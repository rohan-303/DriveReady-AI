from __future__ import annotations

from datetime import datetime, timezone
from uuid import UUID

from sqlmodel import Session, select

from app.core.config import settings
from app.ml.baseline import compute_baseline_deltas, update_rolling_baseline
from app.ml.feature_extraction import extract_features
from app.ml.inference import predict_readiness
from app.models.entities import Baseline, ExplanationLog, FeatureVector, Prediction, SessionRecord, TrialEvent
from app.services.explanations import generate_explanation


def complete_session_pipeline(db: Session, session_id: UUID, generate_text: bool = True) -> Prediction:
    session_record = db.get(SessionRecord, session_id)
    if session_record is None:
        raise ValueError("Session not found")

    events = db.exec(select(TrialEvent).where(TrialEvent.session_id == session_id)).all()
    features = extract_features(
        [
            {
                "task_type": event.task_type,
                "trial_index": event.trial_index,
                "event_type": event.event_type,
                "stimulus_type": event.stimulus_type,
                "expected_response": event.expected_response,
                "actual_response": event.actual_response,
                "correct": event.correct,
                "latency_ms": event.latency_ms,
                "event_ts_ms": event.event_ts_ms,
                "payload": event.payload_json,
            }
            for event in events
        ]
    )

    baseline = db.exec(select(Baseline).where(Baseline.user_id == session_record.user_id)).first()
    if baseline is None:
        baseline = Baseline(user_id=session_record.user_id)
        db.add(baseline)
        db.commit()
        db.refresh(baseline)

    baseline_features = baseline.features_json.copy()
    deltas = compute_baseline_deltas(features, baseline_features, baseline.sample_count)
    prediction_payload = predict_readiness(features, deltas, baseline_features, baseline.sample_count)
    explanation_text = generate_explanation(prediction_payload["explanation_input"]) if generate_text else None

    db.add(FeatureVector(session_id=session_id, features_json=features, baseline_delta_json=deltas))
    stored_snapshot = prediction_payload["explanation_input"] | {
        "baseline_features": baseline_features,
        "baseline_sample_count": baseline.sample_count,
        "explanation": explanation_text,
    }
    prediction = Prediction(
        session_id=session_id,
        readiness_score=prediction_payload["readiness_score"],
        risk_band=prediction_payload["risk_band"],
        reaction_stability_score=prediction_payload["subscores"]["reaction_stability"],
        attention_control_score=prediction_payload["subscores"]["attention_control"],
        sustained_focus_score=prediction_payload["subscores"]["sustained_focus"],
        contributors_json=prediction_payload["contributors"],
        explanation_input_json=stored_snapshot,
    )
    db.add(prediction)

    if explanation_text:
        db.add(
            ExplanationLog(
                session_id=session_id,
                model=settings.openai_model if settings.openai_api_key else "fallback-template",
                input_json=stored_snapshot,
                output_text=explanation_text,
                safety_flags_json={"non_diagnostic": True},
            )
        )

    updated_baseline, sample_count, updated_at = update_rolling_baseline(
        baseline.features_json,
        features,
        baseline.sample_count,
        baseline.rolling_window,
        prediction_payload["signal_stability"]["score"],
    )
    baseline.features_json = updated_baseline
    baseline.sample_count = sample_count
    baseline.updated_at = updated_at
    session_record.status = "completed"
    session_record.completed_at = datetime.now(timezone.utc)

    db.add(baseline)
    db.add(session_record)
    db.commit()
    db.refresh(prediction)
    return prediction

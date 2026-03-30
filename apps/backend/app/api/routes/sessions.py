from datetime import datetime
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select

from app.api.dependencies import get_current_user, get_owned_session_or_404
from app.db.session import get_session
from app.ml.inference import _history_trend
from app.models.entities import Baseline, Prediction, SessionRecord, TrialEvent, User
from app.schemas.sessions import (
    BaselineDeltaSummaryOut,
    HistoryTrendSummaryOut,
    SessionCompleteRequest,
    SessionEventsRequest,
    SessionHistoryResponse,
    SessionResultsResponse,
    SessionStartRequest,
    SessionStartResponse,
)
from app.services.session_pipeline import complete_session_pipeline
from app.services.session_validation import ensure_session_completable, ensure_session_mutable, validate_event_batch

router = APIRouter()


def _build_trial_series(events: list[TrialEvent]) -> dict[str, list[float]]:
    reaction = [
        float(event.latency_ms)
        for event in events
        if event.task_type == "reaction" and event.latency_ms is not None and event.correct
    ]
    sustained = [
        float(event.latency_ms)
        for event in events
        if event.task_type == "sustained_attention" and event.latency_ms is not None and event.correct
    ]
    return {
        "reaction_latencies": reaction,
        "sustained_latencies": sustained,
    }


def _as_trend(values: list[int]) -> HistoryTrendSummaryOut:
    return HistoryTrendSummaryOut.model_validate(_history_trend(values))


def _report_summary(predictions: list[Prediction]) -> dict[str, object]:
    scores = [prediction.readiness_score for prediction in predictions]
    latest = predictions[-1] if predictions else None
    average_score = round(sum(scores) / len(scores), 1) if scores else 0.0
    return {
        "session_count": len(predictions),
        "average_score": average_score,
        "latest_score": latest.readiness_score if latest is not None else None,
        "latest_risk_band": latest.risk_band if latest is not None else None,
        "summary_lines": [
            f"Average readiness across the recent window: {average_score}.",
            f"Current trend: {_as_trend(scores).label.lower()}." if scores else "No completed sessions yet.",
            (
                f"Latest session signal stability: {latest.explanation_input_json.get('signal_stability', {}).get('label', 'n/a')}."
                if latest is not None
                else "Signal stability becomes more useful after completed sessions accumulate."
            ),
        ],
    }


@router.post("/start", response_model=SessionStartResponse)
def start_session(
    payload: SessionStartRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_session),
) -> SessionStartResponse:
    in_progress_session = db.exec(
        select(SessionRecord).where(
            SessionRecord.user_id == current_user.id,
            SessionRecord.status == "in_progress",
        )
    ).first()
    if in_progress_session is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Finish the current in-progress session before starting another one",
        )

    count = len(db.exec(select(SessionRecord).where(SessionRecord.user_id == current_user.id)).all())
    now = datetime.utcnow()
    record = SessionRecord(
        user_id=current_user.id,
        timezone=payload.timezone,
        local_hour=now.hour,
        day_of_week=now.weekday(),
        session_number=count + 1,
        self_report_tag=payload.self_report_tag,
        device_model=payload.device_model,
        app_version=payload.app_version,
        demo_mode=payload.demo_mode,
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return SessionStartResponse(session_id=str(record.id), session_number=record.session_number, started_at=record.started_at.isoformat())


@router.post("/{session_id}/events")
def ingest_events(
    session_id: UUID,
    payload: SessionEventsRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_session),
) -> dict[str, int]:
    session_record = get_owned_session_or_404(session_id, current_user, db)
    ensure_session_mutable(session_record)
    existing_events = db.exec(
        select(TrialEvent).where(TrialEvent.session_id == session_id).order_by(TrialEvent.event_ts_ms)
    ).all()
    validate_event_batch(existing_events, payload.events)

    accepted = 0
    for event in payload.events:
        db.add(
            TrialEvent(
                session_id=session_id,
                task_type=event.task_type,
                trial_index=event.trial_index,
                event_type=event.event_type,
                stimulus_type=event.stimulus_type,
                expected_response=event.expected_response,
                actual_response=event.actual_response,
                correct=event.correct,
                latency_ms=event.latency_ms,
                event_ts_ms=event.event_ts_ms,
                payload_json=event.payload,
            )
        )
        accepted += 1
    db.commit()
    return {"accepted": accepted}


@router.post("/{session_id}/complete")
def complete_session(
    session_id: UUID,
    payload: SessionCompleteRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_session),
) -> dict[str, str | bool]:
    session_record = get_owned_session_or_404(session_id, current_user, db)
    existing_events = db.exec(select(TrialEvent).where(TrialEvent.session_id == session_id)).all()
    existing_prediction = db.exec(select(Prediction).where(Prediction.session_id == session_id)).first()
    ensure_session_completable(session_record, existing_events, existing_prediction)
    prediction = complete_session_pipeline(db, session_id, generate_text=payload.generate_explanation)
    return {
        "session_id": str(session_id),
        "status": "completed",
        "prediction_ready": True,
        "result_id": str(prediction.id),
    }


@router.get("/{session_id}/results", response_model=SessionResultsResponse)
def get_results(
    session_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_session),
) -> SessionResultsResponse:
    get_owned_session_or_404(session_id, current_user, db)
    prediction = db.exec(select(Prediction).where(Prediction.session_id == session_id)).first()
    if prediction is None:
        raise HTTPException(status_code=404, detail="Prediction not found")

    session_record = db.get(SessionRecord, session_id)
    baseline = (
        db.exec(select(Baseline).where(Baseline.user_id == session_record.user_id)).first()
        if session_record is not None
        else None
    )
    history_rows = db.exec(
        select(Prediction)
        .join(SessionRecord, SessionRecord.id == Prediction.session_id)
        .where(SessionRecord.user_id == session_record.user_id)
        .order_by(Prediction.created_at)
    ).all()
    baseline_delta_values = prediction.explanation_input_json.get("baseline_deltas", {})
    trial_events = db.exec(select(TrialEvent).where(TrialEvent.session_id == session_id).order_by(TrialEvent.event_ts_ms)).all()
    return SessionResultsResponse(
        session_id=str(session_id),
        readiness_score=prediction.readiness_score,
        risk_band=prediction.risk_band,
        subscores={
            "reaction_stability": prediction.reaction_stability_score,
            "attention_control": prediction.attention_control_score,
            "sustained_focus": prediction.sustained_focus_score,
        },
        top_contributors=prediction.contributors_json,
        signal_stability=prediction.explanation_input_json.get("signal_stability", {}),
        baseline_delta_summary=BaselineDeltaSummaryOut(
            overall_delta_pct=round(sum(abs(value) for value in baseline_delta_values.values()) * -10, 2),
            compared_to_sessions=prediction.explanation_input_json.get("baseline_sample_count", baseline.sample_count if baseline is not None else 0),
            trend=_as_trend([row.readiness_score for row in history_rows]),
        ),
        subscore_details=prediction.explanation_input_json.get("subscore_details", {}),
        interpretation=prediction.explanation_input_json.get("interpretation", {}),
        trial_series=_build_trial_series(trial_events),
        explanation=prediction.explanation_input_json.get("explanation"),
    )


@router.get("/history", response_model=SessionHistoryResponse)
def get_history(current_user: User = Depends(get_current_user), db: Session = Depends(get_session)) -> SessionHistoryResponse:
    predictions = db.exec(
        select(Prediction, SessionRecord)
        .join(SessionRecord, SessionRecord.id == Prediction.session_id)
        .where(SessionRecord.user_id == current_user.id)
        .order_by(Prediction.created_at)
    ).all()
    score_series = [prediction.readiness_score for prediction, _ in predictions]
    reaction_series = [prediction.reaction_stability_score for prediction, _ in predictions]
    control_series = [prediction.attention_control_score for prediction, _ in predictions]
    sustained_series = [prediction.sustained_focus_score for prediction, _ in predictions]
    return SessionHistoryResponse(
        items=[
            {
                "session_id": str(prediction.session_id),
                "score": prediction.readiness_score,
                "risk_band": prediction.risk_band,
                "created_at": prediction.created_at.isoformat(),
                "subscores": {
                    "reaction_stability": prediction.reaction_stability_score,
                    "attention_control": prediction.attention_control_score,
                    "sustained_focus": prediction.sustained_focus_score,
                },
                "interpretation_headline": prediction.explanation_input_json.get("interpretation", {}).get("headline"),
                "explanation_excerpt": prediction.explanation_input_json.get("explanation"),
                "baseline_delta_summary": {
                    "overall_delta_pct": round(
                        sum(abs(value) for value in prediction.explanation_input_json.get("baseline_deltas", {}).values()) * -10,
                        2,
                    ),
                    "compared_to_sessions": prediction.explanation_input_json.get("baseline_sample_count", 0),
                },
                "signal_stability": prediction.explanation_input_json.get("signal_stability"),
                "top_contributors": prediction.contributors_json[:3],
            }
            for prediction, _session_record in predictions
        ],
        summary={
            "readiness": _as_trend(score_series),
            "reaction_stability": _as_trend(reaction_series),
            "attention_control": _as_trend(control_series),
            "sustained_focus": _as_trend(sustained_series),
        },
        report_summary=_report_summary([prediction for prediction, _session_record in predictions]),
    )

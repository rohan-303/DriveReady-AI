from __future__ import annotations

from typing import Any, Literal

from app.ml.baseline import MIN_BASELINE_COMPARISON_SESSIONS, baseline_is_ready


SubscoreKey = Literal["reactionStability", "attentionControl", "sustainedFocus"]
TrendDirection = Literal["improving", "stable", "declining", "insufficient_data"]

FEATURE_META: dict[str, dict[str, Any]] = {
    "reaction_cv": {
        "label": "response timing variability",
        "unit": "pct",
        "preferred": "lower",
        "subscore": "reactionStability",
        "session_note": "Variability widened during the reaction task.",
        "baseline_note": "relative to your baseline timing consistency",
    },
    "reaction_lapse_count": {
        "label": "slow reaction lapses",
        "unit": "count",
        "preferred": "lower",
        "subscore": "reactionStability",
        "session_note": "More slow responses appeared after the cue.",
        "baseline_note": "compared with your usual lapse rate",
    },
    "reaction_false_start_count": {
        "label": "premature taps",
        "unit": "count",
        "preferred": "lower",
        "subscore": "reactionStability",
        "session_note": "Premature taps appeared before the cue was active.",
        "baseline_note": "compared with your usual pre-cue control",
    },
    "gng_false_alarm_rate": {
        "label": "impulsive no-go taps",
        "unit": "pct",
        "preferred": "lower",
        "subscore": "attentionControl",
        "session_note": "A few more taps happened when the correct action was to hold back.",
        "baseline_note": "relative to your usual inhibition accuracy",
    },
    "gng_miss_rate": {
        "label": "missed go targets",
        "unit": "pct",
        "preferred": "lower",
        "subscore": "attentionControl",
        "session_note": "Some go targets were missed before you responded.",
        "baseline_note": "relative to your typical target detection",
    },
    "gng_hit_rate": {
        "label": "go-target accuracy",
        "unit": "pct",
        "preferred": "higher",
        "subscore": "attentionControl",
        "session_note": "Go-target accuracy stayed strong.",
        "baseline_note": "compared with your usual detection accuracy",
    },
    "gng_response_consistency": {
        "label": "go-trial timing spread",
        "unit": "ms",
        "preferred": "lower",
        "subscore": "attentionControl",
        "session_note": "Go-trial responses were more spread out in timing.",
        "baseline_note": "relative to your usual go-trial consistency",
    },
    "sustained_late_accuracy": {
        "label": "late-task accuracy",
        "unit": "pct",
        "preferred": "higher",
        "subscore": "sustainedFocus",
        "session_note": "Accuracy in the later vigilance segment held up well.",
        "baseline_note": "compared with your usual late-task accuracy",
    },
    "sustained_early_accuracy": {
        "label": "early-task accuracy",
        "unit": "pct",
        "preferred": "higher",
        "subscore": "sustainedFocus",
        "session_note": "Accuracy started strong in the opening vigilance segment.",
        "baseline_note": "compared with your usual early-task accuracy",
    },
    "sustained_decline_pct": {
        "label": "accuracy decline across the task",
        "unit": "pct",
        "preferred": "lower",
        "subscore": "sustainedFocus",
        "session_note": "Accuracy fell as the vigilance task continued.",
        "baseline_note": "relative to your typical within-task drop",
    },
    "sustained_target_misses": {
        "label": "missed vigilance targets",
        "unit": "count",
        "preferred": "lower",
        "subscore": "sustainedFocus",
        "session_note": "A few rare targets were missed in the sustained task.",
        "baseline_note": "relative to your usual vigilance misses",
    },
    "sustained_response_slowing": {
        "label": "late-task slowing",
        "unit": "ms",
        "preferred": "lower",
        "subscore": "sustainedFocus",
        "session_note": "Responses slowed toward the end of the vigilance task.",
        "baseline_note": "compared with your typical late-task speed change",
    },
    "sustained_late_rt_cv": {
        "label": "late-task response consistency",
        "unit": "pct",
        "preferred": "lower",
        "subscore": "sustainedFocus",
        "session_note": "Late-task response timing became less steady.",
        "baseline_note": "compared with your typical late-task consistency",
    },
}


def _clamp(value: float, low: float = 0, high: float = 100) -> int:
    return int(max(low, min(high, round(value))))


def _format_value(value: float, unit: str | None) -> str:
    if unit == "pct":
        return f"{round(value * 100)}%"
    if unit == "ms":
        return f"{round(value)} ms"
    if unit == "count":
        return f"{round(value)}"
    return f"{round(value, 2)}"


def _trend_summary(current: float, baseline: float | None, preferred: str, baseline_sample_count: int) -> str:
    if not baseline_is_ready(baseline_sample_count):
        return f"Baseline calibration is still building and becomes more reliable after {MIN_BASELINE_COMPARISON_SESSIONS} sessions."
    if baseline is None:
        return "A personal baseline is still building for this signal."
    if baseline == 0:
        return "This signal will become more informative as your baseline fills in."

    delta_pct = round(((current - baseline) / abs(baseline)) * 100, 1)
    if abs(delta_pct) < 4:
        return "This signal stayed close to your recent baseline."

    improved = (preferred == "lower" and current < baseline) or (preferred == "higher" and current > baseline)
    direction = "better" if improved else "worse"
    return f"This signal was {abs(delta_pct):.1f}% {direction} than your recent baseline."


def _history_trend(values: list[int]) -> dict[str, Any]:
    if len(values) < 3:
        return {"direction": "insufficient_data", "label": "Needs more sessions", "change": 0.0}

    split = max(len(values) // 2, 1)
    earlier = sum(values[:split]) / len(values[:split])
    later = sum(values[split:]) / len(values[split:])
    change = round(later - earlier, 1)

    if change >= 4:
        return {"direction": "improving", "label": "Improving", "change": change}
    if change <= -4:
        return {"direction": "declining", "label": "Declining", "change": change}
    return {"direction": "stable", "label": "Stable", "change": change}


def _contributor(
    feature_key: str,
    features: dict[str, float],
    baseline_features: dict[str, float],
    baseline_deltas: dict[str, float],
    baseline_sample_count: int,
) -> dict[str, Any]:
    meta = FEATURE_META[feature_key]
    current_value = float(features.get(feature_key, 0.0))
    baseline_value = baseline_features.get(feature_key)
    delta_pct = baseline_deltas.get(f"{feature_key}_delta")
    preferred = meta["preferred"]
    has_ready_baseline = baseline_is_ready(baseline_sample_count) and baseline_value not in (None, 0)
    direction_positive = (
        preferred == "lower" and current_value <= (baseline_value if baseline_value is not None else current_value)
    ) or (preferred == "higher" and current_value >= (baseline_value if baseline_value is not None else current_value))

    if not has_ready_baseline:
        deviation = abs(current_value)
    else:
        deviation = abs(float(delta_pct or 0.0))

    return {
        "feature": feature_key,
        "direction": "positive" if direction_positive else "negative",
        "impact": round(deviation, 3),
        "label": meta["label"].capitalize(),
        "narrative": (
            f"{meta['session_note']} {meta['baseline_note'].capitalize()}."
            if has_ready_baseline
            else f"{meta['session_note']} Baseline calibration is still building."
        ),
        "subscore": meta["subscore"],
        "current_value": round(current_value, 4),
        "baseline_value": round(float(baseline_value), 4) if has_ready_baseline and baseline_value is not None else None,
        "delta_pct": round(float(delta_pct) * 100, 1) if has_ready_baseline and delta_pct is not None else None,
        "unit": meta["unit"],
    }


def _build_signal(
    feature_key: str,
    features: dict[str, float],
    baseline_features: dict[str, float],
    baseline_deltas: dict[str, float],
    baseline_sample_count: int,
    note: str,
) -> dict[str, Any]:
    meta = FEATURE_META[feature_key]
    baseline_value = baseline_features.get(feature_key)
    delta = baseline_deltas.get(f"{feature_key}_delta")
    has_ready_baseline = baseline_is_ready(baseline_sample_count)
    return {
        "feature": feature_key,
        "label": meta["label"].capitalize(),
        "value": round(float(features.get(feature_key, 0.0)), 4),
        "baseline_value": round(float(baseline_value), 4) if has_ready_baseline and baseline_value is not None else None,
        "delta_pct": round(float(delta) * 100, 1) if has_ready_baseline and delta is not None else None,
        "unit": meta["unit"],
        "note": note,
    }


def _build_subscore_details(
    subscores: dict[str, int],
    features: dict[str, float],
    baseline_features: dict[str, float],
    baseline_deltas: dict[str, float],
    baseline_sample_count: int,
    contributors: list[dict[str, Any]],
) -> dict[str, dict[str, Any]]:
    contributor_lookup: dict[str, list[str]] = {
        "reactionStability": [],
        "attentionControl": [],
        "sustainedFocus": [],
    }
    for contributor in contributors:
        subscore = contributor.get("subscore")
        if subscore:
            contributor_lookup[subscore].append(contributor["narrative"])

    return {
        "reactionStability": {
            "key": "reactionStability",
            "title": "Reaction Stability",
            "score": subscores["reaction_stability"],
            "what_it_measures": "How steady and prompt your responses were once the reaction cue appeared.",
            "how_calculated": [
                "Starts with reaction timing consistency across valid response trials.",
                "Applies penalties for slow lapses and premature taps before the cue.",
                "Compares the pattern with your recent reaction baseline when available.",
            ],
            "affected_by": contributor_lookup["reactionStability"][:3],
            "baseline_comparison": _trend_summary(
                features["reaction_cv"], baseline_features.get("reaction_cv"), "lower", baseline_sample_count
            ),
            "measured_signals": [
                _build_signal(
                    "reaction_cv",
                    features,
                    baseline_features,
                    baseline_deltas,
                    baseline_sample_count,
                    "Lower variability indicates steadier reaction timing.",
                ),
                _build_signal(
                    "reaction_lapse_count",
                    features,
                    baseline_features,
                    baseline_deltas,
                    baseline_sample_count,
                    "Higher counts indicate more unusually slow responses.",
                ),
                _build_signal(
                    "reaction_false_start_count",
                    features,
                    baseline_features,
                    baseline_deltas,
                    baseline_sample_count,
                    "Premature taps reduce confidence that the cue was waited for consistently.",
                ),
            ],
        },
        "attentionControl": {
            "key": "attentionControl",
            "title": "Attention Control",
            "score": subscores["attention_control"],
            "what_it_measures": "How accurately you responded when action was required and withheld when it was not.",
            "how_calculated": [
                "Uses go-trial hit rate together with missed targets and no-go false alarms.",
                "Adds a timing-consistency penalty when go responses become uneven.",
                "Compares control and inhibition signals with your recent go/no-go baseline.",
            ],
            "affected_by": contributor_lookup["attentionControl"][:3],
            "baseline_comparison": _trend_summary(
                features["gng_false_alarm_rate"], baseline_features.get("gng_false_alarm_rate"), "lower", baseline_sample_count
            ),
            "measured_signals": [
                _build_signal(
                    "gng_hit_rate",
                    features,
                    baseline_features,
                    baseline_deltas,
                    baseline_sample_count,
                    "Higher hit rate indicates reliable detection when action is required.",
                ),
                _build_signal(
                    "gng_false_alarm_rate",
                    features,
                    baseline_features,
                    baseline_deltas,
                    baseline_sample_count,
                    "Lower false alarms indicate stronger inhibitory control.",
                ),
                _build_signal(
                    "gng_response_consistency",
                    features,
                    baseline_features,
                    baseline_deltas,
                    baseline_sample_count,
                    "Lower timing spread indicates more consistent control on go trials.",
                ),
            ],
        },
        "sustainedFocus": {
            "key": "sustainedFocus",
            "title": "Sustained Focus",
            "score": subscores["sustained_focus"],
            "what_it_measures": "How well accuracy and timing held up as the vigilance task progressed into its later phase.",
            "how_calculated": [
                "Weights early-task accuracy, late-task accuracy, and the drop between them.",
                "Applies added penalties for missed rare targets, late-phase slowing, and late-phase inconsistency.",
                "Compares the end-of-task vigilance pattern with your rolling sustained-attention baseline.",
            ],
            "affected_by": contributor_lookup["sustainedFocus"][:4],
            "baseline_comparison": _trend_summary(
                features["sustained_decline_pct"], baseline_features.get("sustained_decline_pct"), "lower", baseline_sample_count
            ),
            "measured_signals": [
                _build_signal(
                    "sustained_early_accuracy",
                    features,
                    baseline_features,
                    baseline_deltas,
                    baseline_sample_count,
                    "Early accuracy shows how strongly the vigilance task started.",
                ),
                _build_signal(
                    "sustained_late_accuracy",
                    features,
                    baseline_features,
                    baseline_deltas,
                    baseline_sample_count,
                    "Late accuracy shows how well focus held near the end of the task.",
                ),
                _build_signal(
                    "sustained_decline_pct",
                    features,
                    baseline_features,
                    baseline_deltas,
                    baseline_sample_count,
                    "Lower decline means accuracy stayed steadier across the task.",
                ),
                _build_signal(
                    "sustained_response_slowing",
                    features,
                    baseline_features,
                    baseline_deltas,
                    baseline_sample_count,
                    "Lower slowing means the later phase stayed closer to early-task speed.",
                ),
                _build_signal(
                    "sustained_late_rt_cv",
                    features,
                    baseline_features,
                    baseline_deltas,
                    baseline_sample_count,
                    "Lower late-phase variability indicates steadier vigilance timing.",
                ),
            ],
        },
    }


def _build_signal_stability(features: dict[str, float], baseline_sample_count: int) -> dict[str, Any]:
    reaction_coverage = min(features.get("reaction_valid_trial_count", 0.0) / 6, 1.0)
    gng_coverage = min(features.get("gng_total_trial_count", 0.0) / 20, 1.0)
    sustained_coverage = min(features.get("sustained_total_trial_count", 0.0) / 16, 1.0)
    late_vigilance_coverage = min(features.get("sustained_late_valid_trial_count", 0.0) / 4, 1.0)

    reaction_consistency = 1 - min(features.get("reaction_cv", 0.0) / 0.25, 1.0)
    control_consistency = 1 - min(features.get("gng_response_consistency", 0.0) / 120.0, 1.0)
    sustained_consistency = 1 - min(features.get("sustained_late_rt_cv", 0.0) / 0.35, 1.0)
    baseline_maturity = min(baseline_sample_count / 8, 1.0)

    score = _clamp(
        (reaction_coverage * 16)
        + (gng_coverage * 16)
        + (sustained_coverage * 14)
        + (late_vigilance_coverage * 10)
        + (reaction_consistency * 12)
        + (control_consistency * 10)
        + (sustained_consistency * 10)
        + (baseline_maturity * 12)
    )

    if score >= 78:
        label = "High signal stability"
        level = "high"
    elif score >= 58:
        label = "Moderate signal stability"
        level = "moderate"
    else:
        label = "Limited signal stability"
        level = "limited"

    evidence = [
        f"Usable trial coverage: reaction {int(features.get('reaction_valid_trial_count', 0))}, go/no-go {int(features.get('gng_total_trial_count', 0))}, sustained attention {int(features.get('sustained_total_trial_count', 0))}.",
        f"Within-session consistency reflected reaction variability of {round(features.get('reaction_cv', 0.0) * 100)}% and late-task vigilance variability of {round(features.get('sustained_late_rt_cv', 0.0) * 100)}%.",
        (
            f"Baseline maturity is based on {baseline_sample_count} prior sessions."
            if baseline_is_ready(baseline_sample_count)
            else f"Baseline maturity is still building with {baseline_sample_count} prior sessions."
        ),
    ]
    summary = (
        "This stability indicator reflects how complete and internally consistent the measured session signals were, plus how mature your baseline is. It is not a probability of real-world driving safety."
    )
    return {
        "score": score,
        "label": label,
        "level": level,
        "summary": summary,
        "evidence": evidence,
    }


def _build_interpretation(
    readiness_score: int,
    risk_band: str,
    contributors: list[dict[str, Any]],
    subscore_details: dict[str, dict[str, Any]],
    signal_stability: dict[str, Any],
) -> dict[str, Any]:
    strongest = contributors[:3]
    headline = (
        "Stronger attention-readiness signal"
        if risk_band == "low"
        else "Mixed attention-readiness signal"
        if risk_band == "moderate"
        else "More cautionary attention-readiness signal"
    )
    summary = (
        f"This session scored {readiness_score} and landed in the {risk_band} readiness band. "
        f"The clearest measured drivers were {', '.join(item['label'].lower() for item in strongest[:2])}."
    )
    return {
        "headline": headline,
        "summary": summary,
        "evidence": [item["narrative"] for item in strongest],
        "disclaimer": "This system estimates attention-related readiness indicators from short cognitive tasks. It does not determine legal driving fitness, diagnose medical conditions, or replace professional assessment.",
        "signal_stability_summary": signal_stability["summary"],
        "subscore_highlights": {
            key: {
                "score": detail["score"],
                "title": detail["title"],
            }
            for key, detail in subscore_details.items()
        },
    }


def predict_readiness(
    features: dict[str, float],
    baseline_deltas: dict[str, float],
    baseline_features: dict[str, float] | None = None,
    baseline_sample_count: int = 0,
) -> dict[str, Any]:
    baseline_features = baseline_features or {}

    reaction_stability = _clamp(
        100
        - (features["reaction_cv"] * 135)
        - (features["reaction_lapse_count"] * 5.0)
        - (features["reaction_false_start_count"] * 6.5)
    )
    attention_control = _clamp(
        (features["gng_hit_rate"] * 45)
        + ((1 - features["gng_false_alarm_rate"]) * 32)
        + ((1 - features["gng_miss_rate"]) * 15)
        - (features["gng_response_consistency"] * 0.08)
    )
    sustained_accuracy_component = (features["sustained_early_accuracy"] * 18) + (features["sustained_late_accuracy"] * 42)
    sustained_retention_component = (1 - max(features["sustained_decline_pct"], 0.0)) * 24
    sustained_consistency_component = (1 - min(features["sustained_late_rt_cv"], 1.0)) * 12
    sustained_focus = _clamp(
        sustained_accuracy_component
        + sustained_retention_component
        + sustained_consistency_component
        - (features["sustained_target_misses"] * 4.5)
        - (max(features["sustained_response_slowing"], 0) * 0.04)
    )

    delta_penalty = sum(abs(value) for value in baseline_deltas.values()) * 2.8
    readiness_score = _clamp((reaction_stability * 0.34) + (attention_control * 0.33) + (sustained_focus * 0.33) - delta_penalty)

    if readiness_score >= 82:
        risk_band = "low"
    elif readiness_score >= 62:
        risk_band = "moderate"
    else:
        risk_band = "elevated"

    candidate_features = [
        "reaction_cv",
        "reaction_lapse_count",
        "reaction_false_start_count",
        "gng_hit_rate",
        "gng_false_alarm_rate",
        "gng_miss_rate",
        "gng_response_consistency",
        "sustained_late_accuracy",
        "sustained_decline_pct",
        "sustained_target_misses",
        "sustained_response_slowing",
        "sustained_late_rt_cv",
    ]
    contributors = sorted(
        [_contributor(feature, features, baseline_features, baseline_deltas, baseline_sample_count) for feature in candidate_features],
        key=lambda item: item["impact"],
        reverse=True,
    )[:5]

    subscores = {
        "reaction_stability": reaction_stability,
        "attention_control": attention_control,
        "sustained_focus": sustained_focus,
    }
    signal_stability = _build_signal_stability(features, baseline_sample_count)
    subscore_details = _build_subscore_details(
        subscores,
        features,
        baseline_features,
        baseline_deltas,
        baseline_sample_count,
        contributors,
    )
    interpretation = _build_interpretation(readiness_score, risk_band, contributors, subscore_details, signal_stability)

    return {
        "readiness_score": readiness_score,
        "risk_band": risk_band,
        "subscores": subscores,
        "signal_stability": signal_stability,
        "contributors": contributors,
        "subscore_details": subscore_details,
        "interpretation": interpretation,
        "explanation_input": {
            "readiness_score": readiness_score,
            "risk_band": risk_band,
            "subscores": subscores,
            "signal_stability": signal_stability,
            "features": features,
            "baseline_deltas": baseline_deltas,
            "contributors": contributors,
            "subscore_details": subscore_details,
            "interpretation": interpretation,
            "disclaimer": "This is not a diagnosis or legal determination of fitness to drive.",
        },
        "helpers": {
            "history_trend": _history_trend,
            "format_value": _format_value,
        },
    }

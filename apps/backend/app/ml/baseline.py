from __future__ import annotations

from datetime import datetime, timezone

# Baseline comparisons stay muted until a few sessions exist, which keeps early
# sessions from being described as meaningful deviations before the user's
# personal pattern has stabilized.
MIN_BASELINE_COMPARISON_SESSIONS = 3
QUALITY_ONLY_FEATURES = {
    "reaction_valid_trial_count",
    "gng_total_trial_count",
    "sustained_total_trial_count",
    "sustained_late_valid_trial_count",
}


def baseline_is_ready(sample_count: int, minimum_sessions: int = MIN_BASELINE_COMPARISON_SESSIONS) -> bool:
    return sample_count >= minimum_sessions


def compute_baseline_deltas(
    features: dict[str, float],
    baseline_features: dict[str, float],
    sample_count: int,
) -> dict[str, float]:
    deltas: dict[str, float] = {}
    baseline_ready = baseline_is_ready(sample_count)
    for key, value in features.items():
        if key in QUALITY_ONLY_FEATURES or not baseline_ready:
            deltas[f"{key}_delta"] = 0.0
            continue

        baseline_value = baseline_features.get(key, 0.0)
        if baseline_value == 0:
            deltas[f"{key}_delta"] = 0.0
        else:
            deltas[f"{key}_delta"] = round((value - baseline_value) / abs(baseline_value), 4)
    return deltas


def update_rolling_baseline(
    current: dict[str, float],
    new_features: dict[str, float],
    sample_count: int,
    rolling_window: int,
    session_stability_score: int,
) -> tuple[dict[str, float], int, datetime]:
    next_count = min(sample_count + 1, rolling_window)
    updated: dict[str, float] = {}

    if sample_count == 0:
        for key, value in new_features.items():
            if key not in QUALITY_ONLY_FEATURES:
                updated[key] = value
        return updated, next_count, datetime.now(timezone.utc)

    for key, value in new_features.items():
        if key in QUALITY_ONLY_FEATURES:
            continue

        prev = current.get(key, value)

        # Early baselines use cumulative averaging so the first few sessions set
        # a stable anchor. Once enough sessions exist, recent sessions get more
        # weight, but low-stability sessions are damped so noisy runs do not
        # over-steer the baseline.
        if sample_count < MIN_BASELINE_COMPARISON_SESSIONS:
            alpha = 1 / (sample_count + 1)
        else:
            recency_alpha = max(0.12, min(0.28, 2 / (min(sample_count, rolling_window) + 1)))
            stability_multiplier = 0.55 if session_stability_score < 55 else 0.8 if session_stability_score < 75 else 1.0
            alpha = recency_alpha * stability_multiplier

        updated[key] = round((prev * (1 - alpha)) + (value * alpha), 4)

    return updated, next_count, datetime.now(timezone.utc)

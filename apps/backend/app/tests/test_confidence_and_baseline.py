from app.ml.baseline import (
    MIN_BASELINE_COMPARISON_SESSIONS,
    baseline_is_ready,
    compute_baseline_deltas,
    update_rolling_baseline,
)


def test_baseline_deltas_stay_muted_until_baseline_is_ready():
    features = {"reaction_mean_rt": 330.0, "reaction_cv": 0.12}
    baseline = {"reaction_mean_rt": 300.0, "reaction_cv": 0.08}

    warming_deltas = compute_baseline_deltas(features, baseline, sample_count=MIN_BASELINE_COMPARISON_SESSIONS - 1)
    ready_deltas = compute_baseline_deltas(features, baseline, sample_count=MIN_BASELINE_COMPARISON_SESSIONS)

    assert baseline_is_ready(MIN_BASELINE_COMPARISON_SESSIONS - 1) is False
    assert warming_deltas["reaction_mean_rt_delta"] == 0.0
    assert ready_deltas["reaction_mean_rt_delta"] > 0.0


def test_low_stability_session_updates_baseline_more_conservatively():
    current = {"reaction_mean_rt": 300.0}
    features = {"reaction_mean_rt": 360.0}

    updated_low, _, _ = update_rolling_baseline(current, features, sample_count=6, rolling_window=14, session_stability_score=48)
    updated_high, _, _ = update_rolling_baseline(current, features, sample_count=6, rolling_window=14, session_stability_score=84)

    assert updated_low["reaction_mean_rt"] < updated_high["reaction_mean_rt"]

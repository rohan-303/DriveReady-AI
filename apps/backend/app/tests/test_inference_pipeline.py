from app.ml.baseline import compute_baseline_deltas
from app.ml.inference import predict_readiness


def test_predict_readiness_returns_structured_scores():
    features = {
        "reaction_mean_rt": 332.0,
        "reaction_median_rt": 328.0,
        "reaction_sd_rt": 41.0,
        "reaction_cv": 0.12,
        "reaction_lapse_count": 1.0,
        "reaction_false_start_count": 0.0,
        "gng_hit_rate": 0.95,
        "gng_miss_rate": 0.05,
        "gng_false_alarm_rate": 0.1,
        "gng_mean_correct_rt": 360.0,
        "gng_response_consistency": 45.0,
        "sustained_early_accuracy": 0.95,
        "sustained_late_accuracy": 0.9,
        "sustained_early_mean_rt": 388.0,
        "sustained_late_mean_rt": 410.0,
        "sustained_decline_pct": 0.0526,
        "sustained_target_misses": 1.0,
        "sustained_response_slowing": 22.0,
        "sustained_late_rt_sd": 26.0,
        "sustained_late_rt_cv": 0.0634,
    }
    baseline = {
        "reaction_mean_rt": 325.0,
        "gng_false_alarm_rate": 0.06,
        "sustained_decline_pct": 0.03,
    }

    deltas = compute_baseline_deltas(features, baseline, sample_count=5)
    result = predict_readiness(features, deltas, baseline, baseline_sample_count=5)

    assert 0 <= result["readiness_score"] <= 100
    assert result["risk_band"] in {"low", "moderate", "elevated"}
    assert set(result["subscores"].keys()) == {
        "reaction_stability",
        "attention_control",
        "sustained_focus",
    }
    assert len(result["contributors"]) > 0
    assert "subscore_details" in result
    assert result["subscore_details"]["sustainedFocus"]["measured_signals"]
    assert result["interpretation"]["evidence"]
    assert result["signal_stability"]["score"] >= 0

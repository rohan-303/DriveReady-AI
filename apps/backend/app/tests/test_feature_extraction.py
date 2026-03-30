from app.ml.feature_extraction import extract_features


def test_extract_features_returns_expected_keys():
    events = [
        {"task_type": "reaction", "trial_index": 1, "event_type": "response", "stimulus_type": "pulse", "expected_response": True, "actual_response": True, "correct": True, "latency_ms": 300, "event_ts_ms": 1},
        {"task_type": "go_no_go", "trial_index": 1, "event_type": "response", "stimulus_type": "go", "expected_response": True, "actual_response": True, "correct": True, "latency_ms": 350, "event_ts_ms": 2},
        {"task_type": "go_no_go", "trial_index": 2, "event_type": "withhold", "stimulus_type": "no_go", "expected_response": False, "actual_response": False, "correct": True, "latency_ms": None, "event_ts_ms": 3},
        {"task_type": "sustained_attention", "trial_index": 1, "event_type": "response", "stimulus_type": "target", "expected_response": True, "actual_response": True, "correct": True, "latency_ms": 410, "event_ts_ms": 4},
        {"task_type": "sustained_attention", "trial_index": 2, "event_type": "timeout", "stimulus_type": "target", "expected_response": True, "actual_response": False, "correct": False, "latency_ms": None, "event_ts_ms": 5},
    ]

    features = extract_features(events)

    assert "reaction_mean_rt" in features
    assert "gng_false_alarm_rate" in features
    assert "sustained_decline_pct" in features
    assert "sustained_late_rt_cv" in features
    assert "sustained_late_mean_rt" in features

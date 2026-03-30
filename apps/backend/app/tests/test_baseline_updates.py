def test_baseline_updates_after_completion(client, auth_headers):
    start = client.post(
        "/sessions/start",
        headers=auth_headers,
        json={"timezone": "America/New_York", "self_report_tag": "rested", "demo_mode": False},
    )
    session_id = start.json()["session_id"]

    events = [
        {
            "task_type": "reaction",
            "trial_index": 0,
            "event_type": "response",
            "stimulus_type": "green pulse",
            "expected_response": True,
            "actual_response": True,
            "correct": True,
            "latency_ms": 300,
            "event_ts_ms": 1000,
            "payload": {},
        },
        {
            "task_type": "go_no_go",
            "trial_index": 0,
            "event_type": "response",
            "stimulus_type": "go circle",
            "expected_response": True,
            "actual_response": True,
            "correct": True,
            "latency_ms": 350,
            "event_ts_ms": 2000,
            "payload": {},
        },
        {
            "task_type": "sustained_attention",
            "trial_index": 0,
            "event_type": "response",
            "stimulus_type": "rare star",
            "expected_response": True,
            "actual_response": True,
            "correct": True,
            "latency_ms": 410,
            "event_ts_ms": 3000,
            "payload": {},
        },
    ]
    client.post(f"/sessions/{session_id}/events", headers=auth_headers, json={"events": events})
    client.post(f"/sessions/{session_id}/complete", headers=auth_headers, json={"generate_explanation": False})

    baseline = client.get("/baseline", headers=auth_headers)
    assert baseline.status_code == 200
    payload = baseline.json()
    assert payload["sample_count"] == 1
    assert "reaction_mean_rt" in payload["features"]

    results = client.get(f"/sessions/{session_id}/results", headers=auth_headers)
    assert results.status_code == 200
    result_payload = results.json()
    assert "subscore_details" in result_payload
    assert "interpretation" in result_payload
    assert "trial_series" in result_payload
    assert "signal_stability" in result_payload

    history = client.get("/sessions/history", headers=auth_headers)
    assert history.status_code == 200
    history_payload = history.json()
    assert history_payload["items"][0]["top_contributors"] is not None
    assert "summary" in history_payload
    assert "report_summary" in history_payload

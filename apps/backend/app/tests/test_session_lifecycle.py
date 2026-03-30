def _start_session(client, headers):
    response = client.post(
        "/sessions/start",
        headers=headers,
        json={
            "timezone": "America/New_York",
            "self_report_tag": "rested",
            "demo_mode": False,
        },
    )
    assert response.status_code == 200
    return response.json()["session_id"]


def _valid_events():
    return [
        {
            "task_type": "reaction",
            "trial_index": 0,
            "event_type": "response",
            "stimulus_type": "green pulse",
            "expected_response": True,
            "actual_response": True,
            "correct": True,
            "latency_ms": 310,
            "event_ts_ms": 1000,
            "payload": {},
        },
        {
            "task_type": "go_no_go",
            "trial_index": 0,
            "event_type": "withhold",
            "stimulus_type": "no-go square",
            "expected_response": False,
            "actual_response": False,
            "correct": True,
            "latency_ms": None,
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
            "latency_ms": 420,
            "event_ts_ms": 3000,
            "payload": {},
        },
    ]


def test_duplicate_completion_is_rejected(client, auth_headers):
    session_id = _start_session(client, auth_headers)
    ingest = client.post(f"/sessions/{session_id}/events", headers=auth_headers, json={"events": _valid_events()})
    assert ingest.status_code == 200

    complete = client.post(f"/sessions/{session_id}/complete", headers=auth_headers, json={"generate_explanation": False})
    assert complete.status_code == 200

    duplicate = client.post(f"/sessions/{session_id}/complete", headers=auth_headers, json={"generate_explanation": False})
    assert duplicate.status_code == 409
    assert duplicate.json()["detail"] == "Session has already been completed"


def test_invalid_event_order_is_rejected(client, auth_headers):
    session_id = _start_session(client, auth_headers)
    invalid_events = _valid_events()
    invalid_events[1]["event_ts_ms"] = 999

    response = client.post(f"/sessions/{session_id}/events", headers=auth_headers, json={"events": invalid_events})
    assert response.status_code == 409
    assert response.json()["detail"] == "Events must be submitted in strictly increasing timestamp order"


def test_repeated_trial_outcome_submission_is_rejected(client, auth_headers):
    session_id = _start_session(client, auth_headers)
    initial = client.post(
        f"/sessions/{session_id}/events",
        headers=auth_headers,
        json={"events": [_valid_events()[0]]},
    )
    assert initial.status_code == 200

    duplicate = client.post(
        f"/sessions/{session_id}/events",
        headers=auth_headers,
        json={"events": [_valid_events()[0] | {"event_ts_ms": 4000}]},
    )
    assert duplicate.status_code == 409
    assert duplicate.json()["detail"] == "A trial outcome has already been recorded for this task trial"


def test_completed_session_cannot_receive_more_events(client, auth_headers):
    session_id = _start_session(client, auth_headers)
    client.post(f"/sessions/{session_id}/events", headers=auth_headers, json={"events": _valid_events()})
    client.post(f"/sessions/{session_id}/complete", headers=auth_headers, json={"generate_explanation": False})

    response = client.post(f"/sessions/{session_id}/events", headers=auth_headers, json={"events": _valid_events()})
    assert response.status_code == 409
    assert response.json()["detail"] == "Session is no longer mutable"

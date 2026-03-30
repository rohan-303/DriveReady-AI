from __future__ import annotations

from collections.abc import Iterable

from fastapi import HTTPException, status

from app.models.entities import Prediction, SessionRecord, TrialEvent
from app.schemas.sessions import TrialEventIn

TERMINAL_EVENT_TYPES = {"response", "timeout", "withhold", "false_start"}


def ensure_session_mutable(session_record: SessionRecord) -> None:
    if session_record.status != "in_progress":
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Session is no longer mutable",
        )


def ensure_session_completable(
    session_record: SessionRecord,
    existing_events: list[TrialEvent],
    existing_prediction: Prediction | None,
) -> None:
    if session_record.status == "completed" or existing_prediction is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Session has already been completed",
        )
    if session_record.status != "in_progress":
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Session cannot be completed from its current state",
        )
    if not existing_events:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Cannot complete a session before any events have been recorded",
        )


def validate_event_batch(existing_events: list[TrialEvent], new_events: Iterable[TrialEventIn]) -> None:
    new_events = list(new_events)
    if not new_events:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="At least one event is required")

    existing_max_ts = max((event.event_ts_ms for event in existing_events), default=None)
    last_ts = existing_max_ts
    exact_fingerprints = {
        (event.task_type, event.trial_index, event.event_type, event.event_ts_ms) for event in existing_events
    }
    terminal_events = {
        (event.task_type, event.trial_index)
        for event in existing_events
        if event.event_type in TERMINAL_EVENT_TYPES
    }

    batch_exact: set[tuple[str, int, str, int]] = set()
    batch_terminal: set[tuple[str, int]] = set()
    for event in new_events:
        if event.trial_index < 0:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Trial index must be non-negative")
        if last_ts is not None and event.event_ts_ms <= last_ts:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Events must be submitted in strictly increasing timestamp order",
            )

        fingerprint = (event.task_type, event.trial_index, event.event_type, event.event_ts_ms)
        if fingerprint in exact_fingerprints or fingerprint in batch_exact:
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Duplicate event submission detected")
        batch_exact.add(fingerprint)

        if event.event_type in TERMINAL_EVENT_TYPES:
            terminal_key = (event.task_type, event.trial_index)
            if terminal_key in terminal_events or terminal_key in batch_terminal:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="A trial outcome has already been recorded for this task trial",
                )
            batch_terminal.add(terminal_key)

        last_ts = event.event_ts_ms

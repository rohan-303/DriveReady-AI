from __future__ import annotations

from datetime import datetime, timezone
from typing import Any
from uuid import UUID, uuid4

from sqlalchemy import Column, JSON
from sqlmodel import Field, SQLModel


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class User(SQLModel, table=True):
    id: UUID = Field(default_factory=uuid4, primary_key=True)
    email: str = Field(index=True, unique=True)
    password_hash: str
    display_name: str
    demo_account: bool = False
    created_at: datetime = Field(default_factory=utcnow)
    updated_at: datetime = Field(default_factory=utcnow)
    last_active_at: datetime | None = None


class Settings(SQLModel, table=True):
    id: UUID = Field(default_factory=uuid4, primary_key=True)
    user_id: UUID = Field(index=True, unique=True, foreign_key="user.id")
    theme: str = "system"
    notifications_enabled: bool = False
    reduced_motion: bool = False
    consent_accepted_at: datetime | None = None
    privacy_version: str = "2026-03"
    default_self_report_tag: str = "neutral"


class SessionRecord(SQLModel, table=True):
    id: UUID = Field(default_factory=uuid4, primary_key=True)
    user_id: UUID = Field(index=True, foreign_key="user.id")
    status: str = "in_progress"
    started_at: datetime = Field(default_factory=utcnow)
    completed_at: datetime | None = None
    client_started_at: datetime | None = None
    timezone: str
    local_hour: int
    day_of_week: int
    session_number: int
    self_report_tag: str = "neutral"
    device_model: str | None = None
    app_version: str | None = None
    demo_mode: bool = False


class TrialEvent(SQLModel, table=True):
    id: UUID = Field(default_factory=uuid4, primary_key=True)
    session_id: UUID = Field(index=True, foreign_key="sessionrecord.id")
    task_type: str
    trial_index: int
    event_type: str
    stimulus_type: str
    expected_response: bool
    actual_response: bool
    correct: bool
    latency_ms: float | None = None
    event_ts_ms: int
    payload_json: dict[str, Any] = Field(default_factory=dict, sa_column=Column(JSON))


class FeatureVector(SQLModel, table=True):
    id: UUID = Field(default_factory=uuid4, primary_key=True)
    session_id: UUID = Field(index=True, unique=True, foreign_key="sessionrecord.id")
    features_json: dict[str, Any] = Field(default_factory=dict, sa_column=Column(JSON))
    baseline_delta_json: dict[str, Any] = Field(default_factory=dict, sa_column=Column(JSON))
    created_at: datetime = Field(default_factory=utcnow)


class Prediction(SQLModel, table=True):
    id: UUID = Field(default_factory=uuid4, primary_key=True)
    session_id: UUID = Field(index=True, unique=True, foreign_key="sessionrecord.id")
    model_version: str = "heuristic-v1"
    readiness_score: int
    risk_band: str
    reaction_stability_score: int
    attention_control_score: int
    sustained_focus_score: int
    contributors_json: list[dict[str, Any]] = Field(default_factory=list, sa_column=Column(JSON))
    explanation_input_json: dict[str, Any] = Field(default_factory=dict, sa_column=Column(JSON))
    created_at: datetime = Field(default_factory=utcnow)


class Baseline(SQLModel, table=True):
    id: UUID = Field(default_factory=uuid4, primary_key=True)
    user_id: UUID = Field(index=True, unique=True, foreign_key="user.id")
    baseline_version: str = "rolling-v1"
    sample_count: int = 0
    rolling_window: int = 14
    features_json: dict[str, Any] = Field(default_factory=dict, sa_column=Column(JSON))
    updated_at: datetime = Field(default_factory=utcnow)


class ExplanationLog(SQLModel, table=True):
    id: UUID = Field(default_factory=uuid4, primary_key=True)
    session_id: UUID = Field(index=True, foreign_key="sessionrecord.id")
    provider: str = "openai"
    model: str
    input_json: dict[str, Any] = Field(default_factory=dict, sa_column=Column(JSON))
    output_text: str
    safety_flags_json: dict[str, Any] = Field(default_factory=dict, sa_column=Column(JSON))
    created_at: datetime = Field(default_factory=utcnow)

from typing import Any, Literal

from pydantic import BaseModel


class SessionStartRequest(BaseModel):
    timezone: str
    self_report_tag: Literal["rested", "tired", "stressed", "neutral"] = "neutral"
    device_model: str | None = None
    app_version: str | None = None
    demo_mode: bool = False


class SessionStartResponse(BaseModel):
    session_id: str
    session_number: int
    started_at: str


class TrialEventIn(BaseModel):
    task_type: Literal["reaction", "go_no_go", "sustained_attention"]
    trial_index: int
    event_type: str
    stimulus_type: str
    expected_response: bool
    actual_response: bool
    correct: bool
    latency_ms: float | None = None
    event_ts_ms: int
    payload: dict[str, Any] = {}


class SessionEventsRequest(BaseModel):
    events: list[TrialEventIn]


class SessionCompleteRequest(BaseModel):
    generate_explanation: bool = True


class ContributorOut(BaseModel):
    feature: str
    direction: Literal["positive", "negative"]
    impact: float
    label: str
    narrative: str | None = None
    subscore: Literal["reactionStability", "attentionControl", "sustainedFocus"] | None = None
    current_value: float | None = None
    baseline_value: float | None = None
    delta_pct: float | None = None
    unit: Literal["ms", "pct", "count", "score"] | None = None


class MetricSignalDetailOut(BaseModel):
    feature: str
    label: str
    value: float
    baseline_value: float | None = None
    delta_pct: float | None = None
    unit: Literal["ms", "pct", "count", "score"] | None = None
    note: str


class SubscoreDetailOut(BaseModel):
    key: Literal["reactionStability", "attentionControl", "sustainedFocus"]
    title: str
    score: int
    what_it_measures: str
    how_calculated: list[str]
    affected_by: list[str]
    baseline_comparison: str
    measured_signals: list[MetricSignalDetailOut]


class InterpretationSummaryOut(BaseModel):
    headline: str
    summary: str
    evidence: list[str]
    disclaimer: str
    signal_stability_summary: str | None = None


class HistoryTrendSummaryOut(BaseModel):
    direction: Literal["improving", "stable", "declining", "insufficient_data"]
    label: str
    change: float


class BaselineDeltaSummaryOut(BaseModel):
    overall_delta_pct: float
    compared_to_sessions: int
    trend: HistoryTrendSummaryOut


class SignalStabilityOut(BaseModel):
    score: int
    label: str
    level: Literal["high", "moderate", "limited"]
    summary: str
    evidence: list[str]


class SessionResultsResponse(BaseModel):
    session_id: str
    readiness_score: int
    risk_band: Literal["low", "moderate", "elevated"]
    subscores: dict[str, int]
    top_contributors: list[ContributorOut]
    signal_stability: SignalStabilityOut
    baseline_delta_summary: BaselineDeltaSummaryOut
    subscore_details: dict[str, SubscoreDetailOut]
    interpretation: InterpretationSummaryOut
    trial_series: dict[str, list[float]]
    explanation: str | None = None


class SessionHistoryItemOut(BaseModel):
    session_id: str
    score: int
    risk_band: Literal["low", "moderate", "elevated"]
    created_at: str
    subscores: dict[str, int]
    interpretation_headline: str | None = None
    explanation_excerpt: str | None = None
    baseline_delta_summary: dict[str, float | int] | None = None
    signal_stability: SignalStabilityOut | None = None
    top_contributors: list[ContributorOut]


class SessionHistorySummaryOut(BaseModel):
    readiness: HistoryTrendSummaryOut
    reaction_stability: HistoryTrendSummaryOut
    attention_control: HistoryTrendSummaryOut
    sustained_focus: HistoryTrendSummaryOut


class SessionReportSummaryOut(BaseModel):
    session_count: int
    average_score: float
    latest_score: int | None = None
    latest_risk_band: Literal["low", "moderate", "elevated"] | None = None
    summary_lines: list[str]


class SessionHistoryResponse(BaseModel):
    items: list[SessionHistoryItemOut]
    summary: SessionHistorySummaryOut
    report_summary: SessionReportSummaryOut

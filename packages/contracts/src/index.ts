export type RiskBand = "low" | "moderate" | "elevated";
export type TaskType = "reaction" | "go_no_go" | "sustained_attention";
export type SelfReportTag = "rested" | "tired" | "stressed" | "neutral";

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
  demoAccount: boolean;
}

export interface AuthResponse {
  accessToken: string;
  tokenType: "bearer";
  user: AuthUser;
}

export interface RegisterRequest {
  email: string;
  password: string;
  displayName: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface MeResponse {
  user: AuthUser;
  settings: {
    theme: "light" | "dark" | "system";
    notificationsEnabled: boolean;
    reducedMotion: boolean;
  };
}

export interface SessionStartRequest {
  timezone: string;
  selfReportTag?: SelfReportTag;
  deviceModel?: string;
  appVersion?: string;
  demoMode?: boolean;
}

export interface SessionStartResponse {
  sessionId: string;
  sessionNumber: number;
  startedAt: string;
}

export interface TrialEvent {
  taskType: TaskType;
  trialIndex: number;
  eventType: string;
  stimulusType: string;
  expectedResponse: boolean;
  actualResponse: boolean;
  correct: boolean;
  latencyMs?: number | null;
  eventTsMs: number;
  payload?: Record<string, unknown>;
}

export interface SessionEventsRequest {
  events: TrialEvent[];
}

export interface Contributor {
  feature: string;
  direction: "positive" | "negative";
  impact: number;
  label: string;
  narrative?: string;
  subscore?: "reactionStability" | "attentionControl" | "sustainedFocus";
  currentValue?: number;
  baselineValue?: number | null;
  deltaPct?: number | null;
  unit?: "ms" | "pct" | "count" | "score";
}

export interface MetricSignalDetail {
  feature: string;
  label: string;
  value: number;
  baselineValue?: number | null;
  deltaPct?: number | null;
  unit?: "ms" | "pct" | "count" | "score";
  note: string;
}

export interface SubscoreDetail {
  key: "reactionStability" | "attentionControl" | "sustainedFocus";
  title: string;
  score: number;
  whatItMeasures: string;
  howCalculated: string[];
  affectedBy: string[];
  baselineComparison: string;
  measuredSignals: MetricSignalDetail[];
}

export interface InterpretationSummary {
  headline: string;
  summary: string;
  evidence: string[];
  disclaimer: string;
  signalStabilitySummary?: string;
}

export interface HistoryTrendSummary {
  direction: "improving" | "stable" | "declining" | "insufficient_data";
  label: string;
  change: number;
}

export interface SignalStability {
  score: number;
  label: string;
  level: "high" | "moderate" | "limited";
  summary: string;
  evidence: string[];
}

export interface SessionResults {
  sessionId: string;
  readinessScore: number;
  riskBand: RiskBand;
  subscores: {
    reactionStability: number;
    attentionControl: number;
    sustainedFocus: number;
  };
  topContributors: Contributor[];
  signalStability: SignalStability;
  baselineDeltaSummary: {
    overallDeltaPct: number;
    comparedToSessions: number;
    trend: HistoryTrendSummary;
  };
  subscoreDetails: Record<"reactionStability" | "attentionControl" | "sustainedFocus", SubscoreDetail>;
  interpretation: InterpretationSummary;
  trialSeries: {
    reactionLatencies: number[];
    sustainedLatencies: number[];
  };
  explanation?: string;
}

export interface SessionCompleteResponse {
  sessionId: string;
  status: string;
  predictionReady: boolean;
  resultId: string;
}

export interface SessionHistoryItem {
  sessionId: string;
  score: number;
  riskBand: RiskBand;
  createdAt: string;
  subscores: {
    reactionStability: number;
    attentionControl: number;
    sustainedFocus: number;
  };
  interpretationHeadline?: string;
  explanationExcerpt?: string;
  baselineDeltaSummary?: {
    overallDeltaPct: number;
    comparedToSessions: number;
  };
  signalStability?: SignalStability;
  topContributors: Contributor[];
}

export interface SessionHistoryResponse {
  items: SessionHistoryItem[];
  summary: {
    readiness: HistoryTrendSummary;
    reactionStability: HistoryTrendSummary;
    attentionControl: HistoryTrendSummary;
    sustainedFocus: HistoryTrendSummary;
  };
  reportSummary: {
    sessionCount: number;
    averageScore: number;
    latestScore?: number;
    latestRiskBand?: RiskBand;
    summaryLines: string[];
  };
}

export interface BaselineResponse {
  sampleCount: number;
  rollingWindow: number;
  features: Record<string, number>;
  readyForComparison?: boolean;
  updatedAt?: string;
  message?: string;
}

import type {
  AuthResponse,
  BaselineResponse,
  MeResponse,
  SessionCompleteResponse,
  SessionEventsRequest,
  SessionHistoryItem,
  SessionHistoryResponse,
  SessionResults,
  SessionStartRequest,
  SessionStartResponse,
} from "@driveready/contracts";
import { demoResult } from "@/lib/demoData";
import { demoHistoryItems, demoHistorySummary, demoReportSummary, reactionHistory } from "@/lib/historyData";

const demoAuth: AuthResponse = {
  accessToken: "demo-token",
  tokenType: "bearer",
  user: {
    id: "demo-user",
    email: "demo@driveready.ai",
    displayName: "Demo Driver",
    demoAccount: true,
  },
};

const demoStartTime = new Date("2026-03-23T13:00:00.000Z").getTime();

export async function mockLogin(): Promise<AuthResponse> {
  return demoAuth;
}

export async function mockRegister(): Promise<AuthResponse> {
  return demoAuth;
}

export async function mockMe(): Promise<MeResponse> {
  return {
    user: demoAuth.user,
    settings: {
      theme: "system",
      notificationsEnabled: false,
      reducedMotion: false,
    },
  };
}

export async function mockStartSession(_payload: SessionStartRequest): Promise<SessionStartResponse> {
  return {
    sessionId: "demo-seeded-session",
    sessionNumber: demoHistoryItems.length + 1,
    startedAt: new Date(demoStartTime).toISOString(),
  };
}

export async function mockLogEvents(_sessionId: string, payload: SessionEventsRequest): Promise<{ accepted: number }> {
  return { accepted: payload.events.length };
}

export async function mockCompleteSession(sessionId: string): Promise<SessionCompleteResponse> {
  return {
    sessionId,
    status: "completed",
    predictionReady: true,
    resultId: `result-${sessionId}`,
  };
}

export async function mockGetResults(sessionId: string): Promise<SessionResults> {
  return { ...demoResult, sessionId };
}

export async function mockGetHistory(): Promise<SessionHistoryResponse> {
  const items: SessionHistoryItem[] = demoHistoryItems.map((item) => ({ ...item }));
  return {
    items,
    summary: demoHistorySummary,
    reportSummary: demoReportSummary,
  };
}

export async function mockGetBaseline(): Promise<BaselineResponse> {
  return {
    sampleCount: reactionHistory.length,
    rollingWindow: 14,
    readyForComparison: true,
    features: {
      reaction_mean_rt: reactionHistory.reduce((sum, value) => sum + value, 0) / reactionHistory.length,
      gng_hit_rate: 0.92,
    },
    updatedAt: new Date(demoStartTime).toISOString(),
  };
}

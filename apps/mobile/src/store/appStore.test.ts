jest.mock("@/lib/api", () => ({
  ApiError: class ApiError extends Error {},
  api: {
    setAccessToken: jest.fn(),
    login: jest.fn(),
    me: jest.fn(),
    startSession: jest.fn(),
    logSessionEvents: jest.fn(),
    completeSession: jest.fn(),
    getSessionResults: jest.fn(),
    getSessionHistory: jest.fn(),
    getBaseline: jest.fn(),
  },
}));

jest.mock("@/lib/authStorage", () => ({
  loadAuthSession: jest.fn(),
  saveAuthSession: jest.fn(),
  clearAuthSession: jest.fn(),
}));

jest.mock("@/lib/sessionRecovery", () => ({
  loadSessionSnapshot: jest.fn(),
  saveSessionSnapshot: jest.fn(),
  clearSessionSnapshot: jest.fn(),
}));

jest.mock("@/lib/mockApi", () => ({
  mockLogin: jest.fn(),
  mockMe: jest.fn(),
  mockStartSession: jest.fn(),
  mockLogEvents: jest.fn(),
  mockCompleteSession: jest.fn(),
  mockGetResults: jest.fn(),
  mockGetHistory: jest.fn(),
  mockGetBaseline: jest.fn(),
}));

import { api } from "@/lib/api";
import { clearAuthSession, loadAuthSession, saveAuthSession } from "@/lib/authStorage";
import {
  clearSessionSnapshot,
  loadSessionSnapshot,
  saveSessionSnapshot,
} from "@/lib/sessionRecovery";
import {
  mockCompleteSession,
  mockGetBaseline,
  mockGetHistory,
  mockGetResults,
  mockLogEvents,
  mockLogin,
  mockMe,
  mockStartSession,
} from "@/lib/mockApi";
import { useAppStore } from "@/store/appStore";

const mockedApi = api as jest.Mocked<typeof api>;

describe("appStore session flow", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useAppStore.setState({
      authReady: false,
      demoMode: false,
      isProcessing: false,
      lastError: undefined,
      accessToken: undefined,
      currentUser: undefined,
      activeSessionId: undefined,
      stagedEvents: [],
      latestResult: undefined,
      history: [],
      historySummary: undefined,
      reportSummary: undefined,
      baseline: undefined,
    });
    (loadAuthSession as jest.Mock).mockResolvedValue(null);
    (loadSessionSnapshot as jest.Mock).mockResolvedValue(null);
    mockedApi.login.mockResolvedValue({
      accessToken: "token",
      tokenType: "bearer",
      user: { id: "u1", email: "driver@example.com", displayName: "Driver", demoAccount: false },
    });
    mockedApi.me.mockResolvedValue({
      user: { id: "u1", email: "driver@example.com", displayName: "Driver", demoAccount: false },
      settings: { theme: "system", notificationsEnabled: false, reducedMotion: false },
    });
    mockedApi.getSessionHistory.mockResolvedValue({
      items: [],
      summary: {
        readiness: { direction: "insufficient_data", label: "Needs more sessions", change: 0 },
        reactionStability: { direction: "insufficient_data", label: "Needs more sessions", change: 0 },
        attentionControl: { direction: "insufficient_data", label: "Needs more sessions", change: 0 },
        sustainedFocus: { direction: "insufficient_data", label: "Needs more sessions", change: 0 },
      },
      reportSummary: {
        sessionCount: 0,
        averageScore: 0,
        summaryLines: ["No completed sessions yet."],
      },
    });
    mockedApi.getBaseline.mockResolvedValue({ sampleCount: 0, rollingWindow: 14, features: {}, readyForComparison: false });
    mockedApi.startSession.mockResolvedValue({
      sessionId: "s1",
      sessionNumber: 1,
      startedAt: new Date().toISOString(),
    });
    mockedApi.logSessionEvents.mockResolvedValue({ accepted: 1 });
    mockedApi.completeSession.mockResolvedValue({
      sessionId: "s1",
      status: "completed",
      predictionReady: true,
      resultId: "r1",
    });
    mockedApi.getSessionResults.mockResolvedValue({
      sessionId: "s1",
      readinessScore: 77,
      riskBand: "moderate",
      subscores: { reactionStability: 74, attentionControl: 81, sustainedFocus: 76 },
      topContributors: [],
      signalStability: {
        score: 69,
        label: "Moderate signal stability",
        level: "moderate",
        summary: "Structured stability summary",
        evidence: ["Evidence"],
      },
      baselineDeltaSummary: {
        overallDeltaPct: -6.3,
        comparedToSessions: 3,
        trend: { direction: "stable", label: "Stable", change: 1.1 },
      },
      subscoreDetails: {
        reactionStability: {
          key: "reactionStability",
          title: "Reaction Stability",
          score: 74,
          whatItMeasures: "Reaction timing quality",
          howCalculated: ["timing consistency"],
          affectedBy: ["variability widened"],
          baselineComparison: "Close to baseline",
          measuredSignals: [],
        },
        attentionControl: {
          key: "attentionControl",
          title: "Attention Control",
          score: 81,
          whatItMeasures: "Go/no-go control",
          howCalculated: ["hit and false-alarm rates"],
          affectedBy: ["go accuracy remained solid"],
          baselineComparison: "Close to baseline",
          measuredSignals: [],
        },
        sustainedFocus: {
          key: "sustainedFocus",
          title: "Sustained Focus",
          score: 76,
          whatItMeasures: "Vigilance retention",
          howCalculated: ["early accuracy, late accuracy, decline"],
          affectedBy: ["late accuracy softened"],
          baselineComparison: "Slightly below baseline",
          measuredSignals: [],
        },
      },
      interpretation: {
        headline: "Mixed attention-readiness signal",
        summary: "Structured summary",
        evidence: ["Evidence 1"],
        disclaimer: "Disclaimer",
      },
      trialSeries: {
        reactionLatencies: [320],
        sustainedLatencies: [410],
      },
      explanation: "Structured explanation",
    });
  });

  it("runs authenticated session flow from start to results", async () => {
    await useAppStore.getState().bootstrap();
    await useAppStore.getState().beginSession();
    useAppStore.getState().stageEvents([
      {
        taskType: "reaction",
        trialIndex: 0,
        eventType: "response",
        stimulusType: "green pulse",
        expectedResponse: true,
        actualResponse: true,
        correct: true,
        latencyMs: 320,
        eventTsMs: 1000,
      },
    ]);
    const result = await useAppStore.getState().processSession();

    expect(mockedApi.login).toHaveBeenCalled();
    expect(saveAuthSession).toHaveBeenCalled();
    expect(mockedApi.startSession).toHaveBeenCalled();
    expect(mockedApi.logSessionEvents).toHaveBeenCalledWith("s1", expect.objectContaining({ events: expect.any(Array) }));
    expect(mockedApi.completeSession).toHaveBeenCalledWith("s1", true);
    expect(result.readinessScore).toBe(77);
    expect(clearSessionSnapshot).toHaveBeenCalled();
  });

  it("falls back to mock auth and processing when backend is unavailable", async () => {
    mockedApi.login.mockRejectedValue(new TypeError("network"));
    mockedApi.startSession.mockRejectedValue(new TypeError("network"));
    mockedApi.logSessionEvents.mockRejectedValue(new TypeError("network"));
    mockedApi.completeSession.mockRejectedValue(new TypeError("network"));
    mockedApi.getSessionResults.mockRejectedValue(new TypeError("network"));
    mockedApi.getSessionHistory.mockRejectedValue(new TypeError("network"));
    mockedApi.getBaseline.mockRejectedValue(new TypeError("network"));
    (mockLogin as jest.Mock).mockResolvedValue({
      accessToken: "demo-token",
      tokenType: "bearer",
      user: { id: "demo-user", email: "demo@driveready.ai", displayName: "Demo Driver", demoAccount: true },
    });
    (mockGetHistory as jest.Mock).mockResolvedValue({
      items: [],
      summary: {
        readiness: { direction: "insufficient_data", label: "Needs more sessions", change: 0 },
        reactionStability: { direction: "insufficient_data", label: "Needs more sessions", change: 0 },
        attentionControl: { direction: "insufficient_data", label: "Needs more sessions", change: 0 },
        sustainedFocus: { direction: "insufficient_data", label: "Needs more sessions", change: 0 },
      },
      reportSummary: {
        sessionCount: 0,
        averageScore: 0,
        summaryLines: ["No completed sessions yet."],
      },
    });
    (mockGetBaseline as jest.Mock).mockResolvedValue({ sampleCount: 0, rollingWindow: 14, features: {}, readyForComparison: false });
    (mockStartSession as jest.Mock).mockResolvedValue({
      sessionId: "demo-session",
      sessionNumber: 1,
      startedAt: new Date().toISOString(),
    });
    (mockLogEvents as jest.Mock).mockResolvedValue({ accepted: 1 });
    (mockCompleteSession as jest.Mock).mockResolvedValue({
      sessionId: "demo-session",
      status: "completed",
      predictionReady: true,
      resultId: "demo-result",
    });
    (mockGetResults as jest.Mock).mockResolvedValue({
      sessionId: "demo-session",
      readinessScore: 78,
      riskBand: "moderate",
      subscores: { reactionStability: 74, attentionControl: 83, sustainedFocus: 77 },
      topContributors: [],
      signalStability: {
        score: 72,
        label: "Moderate signal stability",
        level: "moderate",
        summary: "Demo stability summary",
        evidence: ["Demo evidence"],
      },
      baselineDeltaSummary: {
        overallDeltaPct: -8.4,
        comparedToSessions: 14,
        trend: { direction: "improving", label: "Improving", change: 6.2 },
      },
      subscoreDetails: {
        reactionStability: {
          key: "reactionStability",
          title: "Reaction Stability",
          score: 74,
          whatItMeasures: "Reaction timing quality",
          howCalculated: ["timing consistency"],
          affectedBy: ["variability widened"],
          baselineComparison: "Below baseline",
          measuredSignals: [],
        },
        attentionControl: {
          key: "attentionControl",
          title: "Attention Control",
          score: 83,
          whatItMeasures: "Go/no-go control",
          howCalculated: ["hit and false-alarm rates"],
          affectedBy: ["control stayed solid"],
          baselineComparison: "Close to baseline",
          measuredSignals: [],
        },
        sustainedFocus: {
          key: "sustainedFocus",
          title: "Sustained Focus",
          score: 77,
          whatItMeasures: "Vigilance retention",
          howCalculated: ["early accuracy, late accuracy, decline"],
          affectedBy: ["late accuracy stayed close to baseline"],
          baselineComparison: "Close to baseline",
          measuredSignals: [],
        },
      },
      interpretation: {
        headline: "Mixed attention-readiness signal",
        summary: "Demo structured summary",
        evidence: ["Demo evidence"],
        disclaimer: "Disclaimer",
      },
      trialSeries: {
        reactionLatencies: [300],
        sustainedLatencies: [420],
      },
      explanation: "Demo explanation",
    });

    await useAppStore.getState().bootstrap();
    await useAppStore.getState().beginSession();
    useAppStore.getState().stageEvents([
      {
        taskType: "reaction",
        trialIndex: 0,
        eventType: "response",
        stimulusType: "green pulse",
        expectedResponse: true,
        actualResponse: true,
        correct: true,
        latencyMs: 300,
        eventTsMs: 1000,
      },
    ]);
    const result = await useAppStore.getState().processSession();

    expect(mockLogin).toHaveBeenCalled();
    expect(mockStartSession).toHaveBeenCalled();
    expect(result.sessionId).toBe("demo-session");
  });

  it("restores interrupted session snapshot during bootstrap", async () => {
    (loadAuthSession as jest.Mock).mockResolvedValue({
      accessToken: "token",
      user: { id: "u1", email: "driver@example.com", displayName: "Driver", demoAccount: false },
    });
    (loadSessionSnapshot as jest.Mock).mockResolvedValue({
      activeSessionId: "recovered-session",
      stagedEvents: [
        {
          taskType: "reaction",
          trialIndex: 0,
          eventType: "response",
          stimulusType: "green pulse",
          expectedResponse: true,
          actualResponse: true,
          correct: true,
          latencyMs: 300,
          eventTsMs: 1000,
        },
      ],
    });

    await useAppStore.getState().bootstrap();

    expect(useAppStore.getState().activeSessionId).toBe("recovered-session");
    expect(useAppStore.getState().stagedEvents).toHaveLength(1);
  });
});

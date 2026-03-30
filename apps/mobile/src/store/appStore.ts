import { create } from "zustand";
import type {
  AuthUser,
  BaselineResponse,
  SessionHistoryResponse,
  SessionHistoryItem,
  SessionResults,
  SessionStartResponse,
  TrialEvent,
} from "@driveready/contracts";
import { ApiError, api } from "@/lib/api";
import { clearAuthSession, loadAuthSession, saveAuthSession } from "@/lib/authStorage";
import {
  mockLogin,
  mockMe,
  mockCompleteSession,
  mockGetBaseline,
  mockGetHistory,
  mockGetResults,
  mockLogEvents,
  mockStartSession,
} from "@/lib/mockApi";
import { clearSessionSnapshot, loadSessionSnapshot, saveSessionSnapshot } from "@/lib/sessionRecovery";

interface AppState {
  authReady: boolean;
  demoMode: boolean;
  isProcessing: boolean;
  lastError?: string;
  accessToken?: string;
  currentUser?: AuthUser;
  activeSessionId?: string;
  stagedEvents: TrialEvent[];
  latestResult?: SessionResults;
  history: SessionHistoryItem[];
  historySummary?: SessionHistoryResponse["summary"];
  reportSummary?: SessionHistoryResponse["reportSummary"];
  baseline?: BaselineResponse;
  setDemoMode: (value: boolean) => void;
  bootstrap: () => Promise<void>;
  ensureAuthenticated: () => Promise<void>;
  beginSession: () => Promise<SessionStartResponse>;
  stageEvents: (events: TrialEvent[]) => void;
  processSession: () => Promise<SessionResults>;
  setLatestResult: (result: SessionResults) => void;
  clearError: () => void;
  resetFlow: () => void;
}

const fallbackApi = {
  login: mockLogin,
  me: mockMe,
  startSession: mockStartSession,
  logSessionEvents: mockLogEvents,
  completeSession: mockCompleteSession,
  getSessionResults: mockGetResults,
  getSessionHistory: mockGetHistory,
  getBaseline: mockGetBaseline,
};

async function withFallback<T>(demoMode: boolean, operation: () => Promise<T>, fallback: () => Promise<T>) {
  if (demoMode) {
    return fallback();
  }
  try {
    return await operation();
  } catch (error) {
    if (error instanceof ApiError || error instanceof TypeError) {
      return fallback();
    }
    throw error;
  }
}

export const useAppStore = create<AppState>((set, get) => ({
  authReady: false,
  demoMode: true,
  isProcessing: false,
  stagedEvents: [],
  history: [],
  setDemoMode: (value) => set({ demoMode: value }),
  bootstrap: async () => {
    await get().ensureAuthenticated();
    const { demoMode } = get();
    const [history, baseline] = await Promise.all([
      withFallback(demoMode, () => api.getSessionHistory(), fallbackApi.getSessionHistory),
      withFallback(demoMode, () => api.getBaseline(), fallbackApi.getBaseline),
    ]);
    const recovery = await loadSessionSnapshot();
    set({
      history: history.items,
      historySummary: history.summary,
      reportSummary: history.reportSummary,
      baseline,
      activeSessionId: recovery?.activeSessionId,
      stagedEvents: recovery?.stagedEvents ?? [],
      authReady: true,
    });
  },
  ensureAuthenticated: async () => {
    const { demoMode, accessToken, currentUser } = get();
    if (accessToken && currentUser) {
      api.setAccessToken(accessToken);
      return;
    }
    const storedAuth = await loadAuthSession();

    if (storedAuth?.accessToken) {
      api.setAccessToken(storedAuth.accessToken);
      try {
        const me = await withFallback(demoMode, () => api.me(), fallbackApi.me);
        set({
          accessToken: storedAuth.accessToken,
          currentUser: me.user,
        });
        return;
      } catch {
        await clearAuthSession();
        api.setAccessToken(undefined);
      }
    }

    const auth = await withFallback(
      demoMode,
      () =>
        api.login({
          email: "demo@driveready.ai",
          password: "Password123!",
        }),
      fallbackApi.login,
    );
    api.setAccessToken(auth.accessToken);
    await saveAuthSession({ accessToken: auth.accessToken, user: auth.user });
    set({
      accessToken: auth.accessToken,
      currentUser: auth.user,
    });
  },
  beginSession: async () => {
    const { demoMode } = get();
    await get().ensureAuthenticated();
    set({ lastError: undefined });
    const session = await withFallback(
      demoMode,
      () =>
        api.startSession({
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          selfReportTag: "neutral",
          appVersion: "1.0.0",
          demoMode,
        }),
      () =>
        fallbackApi.startSession({
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          demoMode: true,
        }),
    );
    set({ activeSessionId: session.sessionId, stagedEvents: [] });
    await saveSessionSnapshot({ activeSessionId: session.sessionId, stagedEvents: [] });
    return session;
  },
  stageEvents: (events) =>
    set((state) => {
      const nextState = { stagedEvents: [...state.stagedEvents, ...events] };
      Promise.resolve(
        saveSessionSnapshot({
          activeSessionId: state.activeSessionId,
          stagedEvents: nextState.stagedEvents,
        }),
      ).catch(() => undefined);
      return nextState;
    }),
  processSession: async () => {
    const { activeSessionId, stagedEvents, demoMode } = get();
    if (!activeSessionId) {
      throw new Error("Session has not been started");
    }
    await get().ensureAuthenticated();

    set({ isProcessing: true, lastError: undefined });

    try {
      await withFallback(
        demoMode,
        () => api.logSessionEvents(activeSessionId, { events: stagedEvents }),
        () => fallbackApi.logSessionEvents(activeSessionId, { events: stagedEvents }),
      );
      await withFallback(
        demoMode,
        () => api.completeSession(activeSessionId, true),
        () => fallbackApi.completeSession(activeSessionId),
      );
      const [result, history, baseline] = await Promise.all([
        withFallback(demoMode, () => api.getSessionResults(activeSessionId), () => fallbackApi.getSessionResults(activeSessionId)),
        withFallback(demoMode, () => api.getSessionHistory(), fallbackApi.getSessionHistory),
        withFallback(demoMode, () => api.getBaseline(), fallbackApi.getBaseline),
      ]);
      set({
        latestResult: result,
        history: history.items,
        historySummary: history.summary,
        reportSummary: history.reportSummary,
        baseline,
        isProcessing: false,
      });
      await clearSessionSnapshot();
      return result;
    } catch (error) {
      set({
        lastError: error instanceof Error ? error.message : "Unable to process session right now.",
        isProcessing: false,
      });
      throw error;
    }
  },
  setLatestResult: (latestResult) => set({ latestResult }),
  clearError: () => set({ lastError: undefined }),
  resetFlow: () => {
    Promise.resolve(clearSessionSnapshot()).catch(() => undefined);
    set({ activeSessionId: undefined, stagedEvents: [], isProcessing: false });
  },
}));

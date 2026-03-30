const fallbackApiUrl = "http://127.0.0.1:8000";
const runtimeProcess = globalThis as typeof globalThis & {
  process?: {
    env?: Record<string, string | undefined>;
  };
};

export const appConfig = {
  apiUrl: runtimeProcess.process?.env?.EXPO_PUBLIC_API_URL ?? fallbackApiUrl,
  requestTimeoutMs: 12000,
};

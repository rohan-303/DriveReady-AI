import type {
  AuthResponse,
  BaselineResponse,
  LoginRequest,
  MeResponse,
  RegisterRequest,
  SessionCompleteResponse,
  SessionEventsRequest,
  SessionHistoryResponse,
  SessionResults,
  SessionStartRequest,
  SessionStartResponse,
} from "@driveready/contracts";
import { appConfig } from "@/lib/config";

type HttpMethod = "GET" | "POST";
let accessToken: string | undefined;

class ApiError extends Error {
  status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

function toCamelCase<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => toCamelCase(item)) as T;
  }
  if (value && typeof value === "object") {
    return Object.entries(value as Record<string, unknown>).reduce((acc, [key, entryValue]) => {
      const camelKey = key.replace(/_([a-z])/g, (_, char: string) => char.toUpperCase());
      acc[camelKey] = toCamelCase(entryValue);
      return acc;
    }, {} as Record<string, unknown>) as T;
  }
  return value;
}

function toSnakeCase<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => toSnakeCase(item)) as T;
  }
  if (value && typeof value === "object") {
    return Object.entries(value as Record<string, unknown>).reduce((acc, [key, entryValue]) => {
      const snakeKey = key.replace(/[A-Z]/g, (char) => `_${char.toLowerCase()}`);
      acc[snakeKey] = toSnakeCase(entryValue);
      return acc;
    }, {} as Record<string, unknown>) as T;
  }
  return value;
}

async function request<TResponse, TBody = undefined>(
  path: string,
  method: HttpMethod,
  body?: TBody,
): Promise<TResponse> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), appConfig.requestTimeoutMs);

  try {
    const response = await fetch(`${appConfig.apiUrl}${path}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
      body: body ? JSON.stringify(toSnakeCase(body)) : undefined,
      signal: controller.signal,
    });

    if (!response.ok) {
      const detail = await response.text();
      throw new ApiError(detail || "Request failed", response.status);
    }

    const json = (await response.json()) as TResponse;
    return toCamelCase(json);
  } finally {
    clearTimeout(timeout);
  }
}

export const api = {
  setAccessToken: (token?: string) => {
    accessToken = token;
  },
  register: (payload: RegisterRequest) =>
    request<AuthResponse, RegisterRequest>("/auth/register", "POST", payload),
  login: (payload: LoginRequest) =>
    request<AuthResponse, LoginRequest>("/auth/login", "POST", payload),
  me: () => request<MeResponse>("/me", "GET"),
  startSession: (payload: SessionStartRequest) =>
    request<SessionStartResponse, SessionStartRequest>("/sessions/start", "POST", payload),
  logSessionEvents: (sessionId: string, payload: SessionEventsRequest) =>
    request<{ accepted: number }, SessionEventsRequest>(`/sessions/${sessionId}/events`, "POST", payload),
  completeSession: (sessionId: string, generateExplanation = true) =>
    request<SessionCompleteResponse, { generateExplanation: boolean }>(`/sessions/${sessionId}/complete`, "POST", {
      generateExplanation,
    }),
  getSessionResults: (sessionId: string) =>
    request<SessionResults>(`/sessions/${sessionId}/results`, "GET"),
  getSessionHistory: () => request<SessionHistoryResponse>("/sessions/history", "GET"),
  getBaseline: () => request<BaselineResponse>("/baseline", "GET"),
};

export { ApiError };

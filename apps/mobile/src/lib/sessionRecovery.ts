import * as SecureStore from "expo-secure-store";
import type { TrialEvent } from "@driveready/contracts";

const SESSION_KEY = "driveready-active-session";

interface SessionSnapshot {
  activeSessionId?: string;
  stagedEvents: TrialEvent[];
}

export async function saveSessionSnapshot(snapshot: SessionSnapshot): Promise<void> {
  await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(snapshot));
}

export async function loadSessionSnapshot(): Promise<SessionSnapshot | null> {
  const value = await SecureStore.getItemAsync(SESSION_KEY);
  if (!value) {
    return null;
  }

  try {
    return JSON.parse(value) as SessionSnapshot;
  } catch {
    return null;
  }
}

export async function clearSessionSnapshot(): Promise<void> {
  await SecureStore.deleteItemAsync(SESSION_KEY);
}

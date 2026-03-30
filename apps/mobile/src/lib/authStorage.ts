import * as SecureStore from "expo-secure-store";
import type { AuthResponse } from "@driveready/contracts";

const AUTH_KEY = "driveready-auth";

interface StoredAuth {
  accessToken: string;
  user: AuthResponse["user"];
}

export async function saveAuthSession(session: StoredAuth): Promise<void> {
  await SecureStore.setItemAsync(AUTH_KEY, JSON.stringify(session));
}

export async function loadAuthSession(): Promise<StoredAuth | null> {
  const value = await SecureStore.getItemAsync(AUTH_KEY);
  if (!value) {
    return null;
  }

  try {
    return JSON.parse(value) as StoredAuth;
  } catch {
    return null;
  }
}

export async function clearAuthSession(): Promise<void> {
  await SecureStore.deleteItemAsync(AUTH_KEY);
}

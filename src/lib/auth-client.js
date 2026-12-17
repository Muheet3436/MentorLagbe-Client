
"use client";

import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

// Normalize: strip trailing slashes and any accidental /api/auth suffix
// (BA client appends /api/auth itself; a suffix here duplicates the prefix).
const AUTH_BASE_URL = (process.env.NEXT_PUBLIC_BETTER_AUTH_URL || "http://localhost:3000")
  .trim()
  .replace(/\/+$/, "")
  .replace(/\/api\/auth$/, "");

export const authClient = createAuthClient({
  baseURL: AUTH_BASE_URL,

  plugins: [jwtClient()],
});

export const {
  signIn,
  signUp,
  signOut,
  useSession,
} = authClient;

export async function getJWTToken() {
  const { data, error } = await authClient.token();

  if (error) {
    throw new Error(
      error.message || "Failed to generate JWT token."
    );
  }

  if (!data?.token) {
    throw new Error("JWT token was not generated.");
  }

  return data.token;
}

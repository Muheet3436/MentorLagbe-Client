
"use client";

import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  baseURL:
    process.env.NEXT_PUBLIC_BETTER_AUTH_URL ||
    "http://localhost:3000",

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

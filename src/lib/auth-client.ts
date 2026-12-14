"use client";

import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  baseURL: typeof window === "undefined"
    ? process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
    : window.location.origin,
  basePath: "/api/auth",
  fetchOptions: { credentials: "include" },
  plugins: [
    jwtClient(),
    inferAdditionalFields({
      user: {
        role: { type: "string", required: false },
        isBlocked: { type: "boolean", required: false },
        businessName: { type: "string", required: false },
        subscriptionPlan: { type: "string", required: false },
        subscriptionExpiresAt: { type: "date", required: false },
      },
    }),
  ],
});

export const { signIn, signUp, signOut, useSession } = authClient;

export async function getJwtToken() {
  const { data, error } = await authClient.token();
  if (error) throw new Error(error.message);
  return data?.token ?? null;
}
"use client";

import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins";
import { getApiUrl } from "./api-url";

export const authClient = createAuthClient({
  baseURL: getApiUrl(),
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
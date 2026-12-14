import { cookies } from "next/headers";
import { getServerApiUrl } from "@/lib/server-api-url";

export type ServerAuthUser = {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role?: "admin" | "vendor" | "customer";
  isBlocked?: boolean;
};

export type ServerSession = {
  session: { id: string; userId: string };
  user: ServerAuthUser;
};

export async function getServerSession(): Promise<ServerSession | null> {
  const cookieHeader = (await cookies()).getAll().map(({ name, value }) => `${name}=${value}`).join("; ");
  if (!cookieHeader) return null;

  const response = await fetch(`${getServerApiUrl()}/api/auth/get-session`, {
    headers: { cookie: cookieHeader },
    cache: "no-store",
  });
  if (response.status === 401) return null;
  if (!response.ok) {
    throw new Error(`Session verification failed with status ${response.status}.`);
  }
  return await response.json() as ServerSession | null;
}

export function dashboardForRole(role: ServerAuthUser["role"]) {
  if (role === "admin") return "/dashboard/admin";
  if (role === "vendor") return "/dashboard/vendor";
  if (role === "customer") return "/dashboard/customer";
  return null;
}
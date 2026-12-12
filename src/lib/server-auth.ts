import { cookies } from "next/headers";
import { getApiUrl } from "@/lib/api-url";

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

  try {
    const response = await fetch(`${getApiUrl()}/api/auth/get-session`, {
      headers: { cookie: cookieHeader },
      cache: "no-store",
    });
    if (!response.ok) return null;
    return await response.json() as ServerSession | null;
  } catch {
    return null;
  }
}

export function dashboardForRole(role: ServerAuthUser["role"]) {
  if (role === "admin") return "/dashboard/admin";
  if (role === "vendor") return "/dashboard/vendor";
  if (role === "customer") return "/dashboard/customer";
  return null;
}
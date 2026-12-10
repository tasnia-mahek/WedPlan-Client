import type { ReactNode } from "react";
import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getApiUrl } from "@/lib/api-url";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<DashboardAccessFallback />}>
      <DashboardAccessGuard>{children}</DashboardAccessGuard>
    </Suspense>
  );
}

async function DashboardAccessGuard({ children }: { children: ReactNode }) {
  const cookieHeader = (await cookies()).getAll().map(({ name, value }) => `${name}=${value}`).join("; ");
  const response = await fetch(`${getApiUrl()}/api/auth/get-session`, {
    headers: { cookie: cookieHeader },
    cache: "no-store",
  });
  console.log("[dashboard] Better Auth get-session status:", response.status);

  if (!response.ok) redirect("/sign-in");

  const session = await response.json() as { user?: { isBlocked?: boolean } } | null;
  if (!session?.user) redirect("/sign-in");
  if (session.user.isBlocked) {
    redirect("/blocked");
  }

  return children;
}

function DashboardAccessFallback() {
  return <main className="min-h-screen bg-background px-4 py-10" aria-busy="true"><p className="mx-auto max-w-7xl text-sm text-muted-foreground">Loading your dashboard...</p></main>;
}
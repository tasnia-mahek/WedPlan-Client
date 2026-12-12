import type { ReactNode } from "react";
import { Suspense } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { dashboardForRole } from "@/lib/dashboard-navigation";
import { getServerSession } from "@/lib/server-auth";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<DashboardAccessFallback />}>
      <DashboardAccessGuard>{children}</DashboardAccessGuard>
    </Suspense>
  );
}

async function DashboardAccessGuard({ children }: { children: ReactNode }) {
  const session = await getServerSession();
  if (!session?.user) redirect("/sign-in");
  if (session.user.isBlocked) {
    redirect("/blocked");
  }

  if (session.user.role !== "admin" && session.user.role !== "vendor" && session.user.role !== "customer") {
    redirect("/sign-in");
  }

  const pathname = (await headers()).get("x-wedplan-pathname")?.split("?")[0].replace(/\/+$/, "") ?? "";
  if (pathname === "/dashboard") redirect(dashboardForRole(session.user.role));
  const requestedRole = pathname.split("/")[2];
  if (requestedRole && requestedRole !== session.user.role) {
    redirect(dashboardForRole(session.user.role));
  }

  return <DashboardShell user={{ ...session.user, role: session.user.role }}>{children}</DashboardShell>;
}

function DashboardAccessFallback() {
  return <main className="min-h-screen bg-background px-4 py-10" aria-busy="true"><p className="mx-auto max-w-7xl text-sm text-muted-foreground">Loading your dashboard...</p></main>;
}
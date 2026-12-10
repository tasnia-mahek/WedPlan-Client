import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder";
import { dashboardForRole, getServerSession } from "@/lib/server-auth";

export default function AdminDashboardPage() {
  return <Suspense fallback={<p className="p-8 text-sm text-muted-foreground">Loading dashboard...</p>}><AdminDashboardContent /></Suspense>;
}

async function AdminDashboardContent() {
  const session = await getServerSession();
  if (!session?.user) redirect("/sign-in?callbackUrl=%2Fdashboard%2Fadmin");
  if (session.user.isBlocked) redirect("/blocked");
  if (session.user.role !== "admin") {
    const destination = dashboardForRole(session.user.role);
    if (destination) redirect(destination);
    notFound();
  }

  return <DashboardPlaceholder title="Admin dashboard" />;
}
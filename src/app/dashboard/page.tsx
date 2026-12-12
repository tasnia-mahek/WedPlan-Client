import { redirect } from "next/navigation";
import { dashboardForRole } from "@/lib/dashboard-navigation";
import { getServerSession } from "@/lib/server-auth";

export default async function DashboardPage() {
  const session = await getServerSession();
  if (!session?.user) redirect("/sign-in");
  if (session.user.isBlocked) redirect("/blocked");
  if (session.user.role) redirect(dashboardForRole(session.user.role));
  redirect("/sign-in");
}

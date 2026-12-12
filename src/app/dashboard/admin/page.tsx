import { DashboardSection } from "@/components/dashboard/dashboard-section";

export default function AdminDashboardPage() {
  return (
    <DashboardSection
      role="admin"
      title="Platform overview"
      description="Review activity across the WedPlan platform and manage its members."
    />
  );
}
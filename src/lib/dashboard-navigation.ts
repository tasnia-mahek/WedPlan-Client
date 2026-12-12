import {
  BarChart3,
  BriefcaseBusiness,
  CalendarDays,
  CreditCard,
  Plus,
  Settings,
  Users,
  type LucideIcon,
} from "lucide-react";

export type DashboardRole = "admin" | "vendor" | "customer";

export type DashboardNavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
};

const navigation: Record<DashboardRole, DashboardNavItem[]> = {
  customer: [
    { href: "/dashboard/customer", label: "Overview", icon: BarChart3 },
    { href: "/dashboard/customer/bookings", label: "My Bookings", icon: CalendarDays },
    { href: "/dashboard/customer/profile", label: "Profile Settings", icon: Settings },
  ],
  vendor: [
    { href: "/dashboard/vendor", label: "Overview", icon: BarChart3 },
    { href: "/dashboard/vendor/services", label: "My Services", icon: BriefcaseBusiness },
    { href: "/dashboard/vendor/add-service", label: "Add Service", icon: Plus },
    { href: "/dashboard/vendor/booking-requests", label: "Booking Requests", icon: CalendarDays },
    { href: "/dashboard/vendor/subscription", label: "Subscription", icon: CreditCard },
    { href: "/dashboard/vendor/profile", label: "Profile Settings", icon: Settings },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: BarChart3 },
    { href: "/dashboard/admin/users", label: "Manage Users", icon: Users },
    { href: "/dashboard/admin/services", label: "Manage Services", icon: BriefcaseBusiness },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: CreditCard },
  ],
};

export const dashboardRoleLabels: Record<DashboardRole, string> = {
  admin: "Admin",
  vendor: "Vendor",
  customer: "Customer",
};

export function dashboardNavigation(role: DashboardRole) {
  return navigation[role];
}

export function dashboardForRole(role: DashboardRole) {
  return `/dashboard/${role}`;
}

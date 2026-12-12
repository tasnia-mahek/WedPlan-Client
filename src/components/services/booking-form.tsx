"use client";

import { useSession } from "@/lib/auth-client";
import { BookingPanel } from "@/components/services/booking-panel";

type BookingFormProps = {
  serviceId: string;
  serviceVendorId: string;
};

export function BookingForm(props: BookingFormProps) {
  const { data: session } = useSession();
  const userRole = session?.user.role;
  const role = userRole === "customer" || userRole === "vendor" || userRole === "admin"
    ? userRole
    : "guest";

  return (
    <BookingPanel
      {...props}
      user={{ role, vendorId: role === "vendor" ? session?.user.id ?? null : null }}
    />
  );
}
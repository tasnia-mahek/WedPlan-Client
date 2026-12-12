"use client";

import { useSession } from "@/lib/auth-client";
import { BookingPanel } from "@/components/services/booking-panel";

type BookingFormProps = {
  serviceVendorId: string;
};

export function BookingForm({ serviceVendorId }: BookingFormProps) {
  const { data: session } = useSession();
  const userRole = session?.user.role;
  const role = userRole === "customer" || userRole === "vendor" || userRole === "admin"
    ? userRole
    : "guest";

  return (
    <BookingPanel
      serviceVendorId={serviceVendorId}
      user={{ role, vendorId: role === "vendor" ? session?.user.id ?? null : null }}
    />
  );
}
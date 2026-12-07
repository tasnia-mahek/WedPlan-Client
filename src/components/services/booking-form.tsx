"use client";

import type { MockUser } from "@/lib/mock-session";
import { BookingPanel } from "@/components/services/booking-panel";

type BookingFormProps = {
  serviceId: string;
  serviceVendorId: string;
  user: MockUser;
};

export function BookingForm(props: BookingFormProps) {
  return <BookingPanel {...props} />;
}
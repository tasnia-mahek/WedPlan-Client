"use client";

import { BookingPanel } from "@/components/services/booking-panel";

type BookingFormProps = {
  serviceId: string;
  serviceVendorId: string;
};

export function BookingForm({ serviceId, serviceVendorId }: BookingFormProps) {
  return <BookingPanel serviceId={serviceId} serviceVendorId={serviceVendorId} />;
}
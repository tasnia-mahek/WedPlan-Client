"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { CalendarDays, CheckCircle2, MapPin, MessageSquareText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export type MockUser = {
  role: "guest" | "customer" | "vendor" | "admin";
  vendorId: string | null;
};

type BookingPanelProps = {
  serviceId: string;
  serviceVendorId: string;
  user: MockUser;
};

const fieldClass = "mt-1.5 w-full rounded-xl border border-gold/45 bg-white px-3.5 py-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground/70 focus-visible:ring-2 focus-visible:ring-primary/30 disabled:cursor-not-allowed disabled:bg-muted/50";

function localDateValue() {
  const date = new Date();
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60_000).toISOString().slice(0, 10);
}

export function BookingPanel({ serviceId, serviceVendorId, user }: BookingPanelProps) {
  const [errors, setErrors] = useState<{ eventDate?: string; eventLocation?: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const isCustomer = user.role === "customer";
  const isOwner = user.role === "vendor" && user.vendorId === serviceVendorId;
  const callbackUrl = `/services/${serviceId}`;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const eventDate = String(formData.get("eventDate") ?? "");
    const eventLocation = String(formData.get("eventLocation") ?? "").trim();
    const nextErrors: typeof errors = {};

    if (!eventDate) nextErrors.eventDate = "Choose an event date.";
    else if (eventDate < localDateValue()) nextErrors.eventDate = "Choose today or a future date.";
    if (!eventLocation) nextErrors.eventLocation = "Enter the event location.";

    setErrors(nextErrors);
    setIsSuccess(false);
    if (Object.keys(nextErrors).length) return;

    setIsSubmitting(true);
    // TODO: Submit this booking request to the Express API.
    await new Promise((resolve) => setTimeout(resolve, 700));
    setIsSubmitting(false);
    setIsSuccess(true);
    event.currentTarget.reset();
  }

  return (
    <Card className="rounded-3xl border border-gold/40 p-5 shadow-sm sm:p-6">
      <h2 className="font-serif text-2xl text-foreground">Request a booking</h2>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">Share a few details about your event to get started.</p>

      {user.role === "vendor" && (
        <p role="status" className="mt-4 rounded-2xl bg-secondary px-4 py-3 text-sm text-wine">
          {isOwner ? "This is your service. Vendors cannot book services." : "Vendors cannot book services."}
        </p>
      )}
      {user.role === "admin" && <p role="status" className="mt-4 rounded-2xl bg-secondary px-4 py-3 text-sm text-wine">Admins cannot submit booking requests.</p>}

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <fieldset disabled={!isCustomer} className="space-y-4 disabled:opacity-70">
          <div>
            <label htmlFor="event-date" className="flex items-center gap-2 text-sm font-medium text-foreground"><CalendarDays aria-hidden="true" className="size-4 text-gold-dark" />Event Date</label>
            <input id="event-date" name="eventDate" type="date" min={localDateValue()} className={fieldClass} aria-invalid={Boolean(errors.eventDate)} aria-describedby={errors.eventDate ? "event-date-error" : undefined} />
            {errors.eventDate && <p id="event-date-error" className="mt-1 text-xs text-destructive">{errors.eventDate}</p>}
          </div>
          <div>
            <label htmlFor="event-location" className="flex items-center gap-2 text-sm font-medium text-foreground"><MapPin aria-hidden="true" className="size-4 text-gold-dark" />Event Location</label>
            <input id="event-location" name="eventLocation" type="text" placeholder="Venue or area" className={fieldClass} aria-invalid={Boolean(errors.eventLocation)} aria-describedby={errors.eventLocation ? "event-location-error" : undefined} />
            {errors.eventLocation && <p id="event-location-error" className="mt-1 text-xs text-destructive">{errors.eventLocation}</p>}
          </div>
          <div>
            <label htmlFor="event-message" className="flex items-center gap-2 text-sm font-medium text-foreground"><MessageSquareText aria-hidden="true" className="size-4 text-gold-dark" />Additional Message</label>
            <textarea id="event-message" name="message" rows={3} placeholder="Tell the vendor what you have in mind" className={`${fieldClass} resize-y`} />
          </div>
        </fieldset>

        {user.role === "guest" ? (
          <Button nativeButton={false} role="link" className="h-11 w-full rounded-full" render={<Link href={`/sign-in?callbackUrl=${encodeURIComponent(callbackUrl)}`}>Sign in to book</Link>} />
        ) : isCustomer ? (
          <Button type="submit" disabled={isSubmitting} className="h-11 w-full rounded-full">
            {isSubmitting ? "Sending request..." : "Send booking request"}
          </Button>
        ) : (
          <Button type="button" disabled className="h-11 w-full rounded-full">Booking unavailable</Button>
        )}

        {isSuccess && <p role="status" className="flex items-center gap-2 rounded-2xl bg-olive/10 px-4 py-3 text-sm text-olive"><CheckCircle2 aria-hidden="true" className="size-4 shrink-0" />Booking request sent. The vendor will be in touch.</p>}
      </form>
    </Card>
  );
}
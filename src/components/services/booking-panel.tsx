"use client";

import { CalendarDays, MapPin, MessageSquareText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type BookingUser = {
  role: "guest" | "customer" | "vendor" | "admin";
  vendorId: string | null;
};

type BookingPanelProps = {
  serviceVendorId: string;
  user: BookingUser;
};

const fieldClass = "mt-1.5 w-full rounded-xl border border-gold/45 bg-white px-3.5 py-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground/70 focus-visible:ring-2 focus-visible:ring-primary/30 disabled:cursor-not-allowed disabled:bg-muted/50";

export function BookingPanel({ serviceVendorId, user }: BookingPanelProps) {
  const isCustomer = user.role === "customer";
  const isOwner = user.role === "vendor" && user.vendorId === serviceVendorId;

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
      {(user.role === "guest" || isCustomer) && <p role="status" className="mt-4 rounded-2xl bg-secondary px-4 py-3 text-sm text-wine">Customer booking requests are coming soon.</p>}

      <div className="mt-5 space-y-4">
        <fieldset disabled className="space-y-4 opacity-70">
          <div>
            <label htmlFor="event-date" className="flex items-center gap-2 text-sm font-medium text-foreground"><CalendarDays aria-hidden="true" className="size-4 text-gold-dark" />Event Date</label>
            <input id="event-date" name="eventDate" type="date" className={fieldClass} />
          </div>
          <div>
            <label htmlFor="event-location" className="flex items-center gap-2 text-sm font-medium text-foreground"><MapPin aria-hidden="true" className="size-4 text-gold-dark" />Event Location</label>
            <input id="event-location" name="eventLocation" type="text" placeholder="Venue or area" className={fieldClass} />
          </div>
          <div>
            <label htmlFor="event-message" className="flex items-center gap-2 text-sm font-medium text-foreground"><MessageSquareText aria-hidden="true" className="size-4 text-gold-dark" />Additional Message</label>
            <textarea id="event-message" name="message" rows={3} placeholder="Tell the vendor what you have in mind" className={`${fieldClass} resize-y`} />
          </div>
        </fieldset>

        <Button type="button" disabled className="h-11 w-full rounded-full">Booking requests coming soon</Button>
      </div>
    </Card>
  );
}
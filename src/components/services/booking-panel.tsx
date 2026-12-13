"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays, LoaderCircle, MapPin, MessageSquareText } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ApiError, apiRequest } from "@/lib/api-client";
import { useSession } from "@/lib/auth-client";

type BookingPanelProps = {
  serviceId: string;
  serviceVendorId: string;
};

const fieldClass = "mt-1.5 w-full rounded-xl border border-gold/45 bg-white px-3.5 py-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground/70 focus-visible:ring-2 focus-visible:ring-primary/30";

export function BookingPanel({ serviceId, serviceVendorId }: BookingPanelProps) {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const [eventDate, setEventDate] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [message, setMessage] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const role = session?.user ? (session.user as { role?: string }).role : undefined;
  const isOwner = role === "vendor" && session?.user.id === serviceVendorId;
  const signInHref = `/sign-in?callbackUrl=${encodeURIComponent(`/services/${serviceId}`)}`;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFieldError("");
    if (!session?.user) {
      router.push(signInHref);
      return;
    }
    if (role !== "customer") {
      toast.error(role === "admin" ? "Admins cannot submit booking requests." : "Only customers can submit booking requests.");
      return;
    }
    if (!eventDate || !eventLocation.trim() || eventLocation.trim().length > 200 || message.length > 2000) {
      setFieldError("Enter a valid event date and location. The location must be 200 characters or fewer and the message 2000 characters or fewer.");
      return;
    }

    setIsSubmitting(true);
    try {
      await apiRequest<{ message: string; booking: { id: string } }>("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId,
          eventDate,
          eventLocation: eventLocation.trim(),
          message,
        }),
      });
      toast.success("Your booking request has been sent.");
      setEventDate("");
      setEventLocation("");
      setMessage("");
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 401) {
        router.push(signInHref);
      } else {
        const errorMessage = cause instanceof Error ? cause.message : "Could not send your booking request.";
        setFieldError(errorMessage);
        toast.error(errorMessage);
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Card className="rounded-3xl border border-gold/40 p-5 shadow-sm sm:p-6">
      <h2 className="font-serif text-2xl text-foreground">Request a booking</h2>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">Share a few details about your event to get started.</p>

      {role === "vendor" && (
        <p role="status" className="mt-4 rounded-2xl bg-secondary px-4 py-3 text-sm text-wine">
          {isOwner ? "This is your service. Vendors cannot book services." : "Vendors cannot submit booking requests."}
        </p>
      )}
      {role === "admin" && <p role="status" className="mt-4 rounded-2xl bg-secondary px-4 py-3 text-sm text-wine">Admins cannot submit booking requests.</p>}

      {isPending ? (
        <div className="mt-5 h-52 animate-pulse rounded-2xl bg-blush/70" aria-label="Loading booking form" />
      ) : role === "customer" ? (
        <form onSubmit={submit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="event-date" className="flex items-center gap-2 text-sm font-medium text-foreground"><CalendarDays aria-hidden="true" className="size-4 text-gold-dark" />Event Date</label>
            <input id="event-date" name="eventDate" type="date" required value={eventDate} onChange={(event) => setEventDate(event.target.value)} className={fieldClass} />
          </div>
          <div>
            <label htmlFor="event-location" className="flex items-center gap-2 text-sm font-medium text-foreground"><MapPin aria-hidden="true" className="size-4 text-gold-dark" />Event Location</label>
            <input id="event-location" name="eventLocation" type="text" maxLength={200} required value={eventLocation} onChange={(event) => setEventLocation(event.target.value)} placeholder="Venue or area" className={fieldClass} />
          </div>
          <div>
            <label htmlFor="event-message" className="flex items-center gap-2 text-sm font-medium text-foreground"><MessageSquareText aria-hidden="true" className="size-4 text-gold-dark" />Additional Message</label>
            <textarea id="event-message" name="message" rows={3} maxLength={2000} value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Tell the vendor what you have in mind" className={`${fieldClass} resize-y`} />
          </div>
          {fieldError && <p role="alert" className="rounded-xl bg-destructive/5 p-3 text-sm text-destructive">{fieldError}</p>}
          <Button type="submit" disabled={isSubmitting} className="h-11 w-full rounded-full bg-primary text-white hover:bg-wine">
            {isSubmitting && <LoaderCircle aria-hidden="true" className="animate-spin" />}
            {isSubmitting ? "Sending request..." : "Send booking request"}
          </Button>
        </form>
      ) : role === "guest" || !role ? (
        <div className="mt-5 space-y-3">
          <p className="rounded-2xl bg-secondary px-4 py-3 text-sm text-wine">Sign in as a customer to request this booking.</p>
          <Button nativeButton={false} render={<Link href={signInHref} />} className="h-11 w-full rounded-full bg-primary text-white hover:bg-wine">
            Sign in to request booking
          </Button>
        </div>
      ) : null}
    </Card>
  );
}

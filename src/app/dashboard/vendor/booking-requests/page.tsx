"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { Check, LoaderCircle, X } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { apiRequest } from "@/lib/api-client";

type BookingStatus = "pending" | "accepted" | "rejected" | "cancelled";
type VendorBooking = {
  id: string;
  customer: { name: string; email: string; image: string | null };
  service: { id: string; name: string; image: string | null };
  eventDate: string;
  eventLocation: string;
  message: string;
  status: BookingStatus;
  createdAt: string;
};
type FilterStatus = "all" | BookingStatus;
type Decision = { booking: VendorBooking; status: "accepted" | "rejected" };

const filters: Array<{ value: FilterStatus; label: string }> = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "accepted", label: "Accepted" },
  { value: "rejected", label: "Rejected" },
  { value: "cancelled", label: "Cancelled" },
];
const statusClass: Record<BookingStatus, string> = {
  pending: "border-amber-300 bg-amber-50 text-amber-800",
  accepted: "border-emerald-300 bg-emerald-50 text-emerald-800",
  rejected: "border-red-300 bg-red-50 text-red-800",
  cancelled: "border-gray-300 bg-gray-50 text-gray-700",
};

export default function VendorBookingRequestsPage() {
  const [bookings, setBookings] = useState<VendorBooking[]>([]);
  const [filter, setFilter] = useState<FilterStatus>("all");
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [busyId, setBusyId] = useState("");
  const [decision, setDecision] = useState<Decision | null>(null);

  const loadBookings = useCallback(async () => {
    try {
      const query = filter === "all" ? "" : `?status=${encodeURIComponent(filter)}`;
      const result = await apiRequest<{ bookings: VendorBooking[] }>(`/api/vendor/bookings${query}`);
      setBookings(result.bookings);
      setLoadError("");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not load booking requests.";
      setLoadError(message);
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    let active = true;
    apiRequest<{ bookings: VendorBooking[] }>(`/api/vendor/bookings${filter === "all" ? "" : `?status=${encodeURIComponent(filter)}`}`)
      .then((result) => {
        if (active) {
          setBookings(result.bookings);
          setLoadError("");
        }
      })
      .catch((error: unknown) => {
        const message = error instanceof Error ? error.message : "Could not load booking requests.";
        if (active) setLoadError(message);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => { active = false; };
  }, [filter]);

  async function processDecision() {
    if (!decision) return;
    const { booking, status } = decision;
    setBusyId(booking.id);
    try {
      await apiRequest(`/api/vendor/bookings/${booking.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      setBookings((current) => current
        .map((item) => item.id === booking.id ? { ...item, status } : item)
        .filter((item) => filter === "all" || item.status === filter));
      toast.success(status === "accepted" ? "Booking request accepted." : "Booking request rejected.");
      setDecision(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not process the booking request.");
    } finally {
      setBusyId("");
    }
  }

  return (
    <section className="space-y-6">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-gold-dark">Vendor dashboard</p>
        <h2 className="mt-2 font-serif text-3xl text-foreground sm:text-4xl">Booking requests</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Review event details and respond to customer requests.</p>
      </header>

      <div role="tablist" aria-label="Filter booking requests" className="flex flex-wrap gap-2">
        {filters.map(({ value, label }) => (
          <button key={value} type="button" role="tab" aria-selected={filter === value} onClick={() => {
            if (value !== filter) {
              setIsLoading(true);
              setLoadError("");
              setFilter(value);
            }
          }}
            className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${filter === value ? "border-primary bg-primary text-white" : "border-gold/35 bg-white text-wine hover:bg-blush"}`}>
            {label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="grid gap-4 xl:grid-cols-2" aria-label="Loading booking requests">
          {Array.from({ length: 4 }, (_, index) => <div key={index} className="h-56 animate-pulse rounded-2xl bg-white/70" />)}
        </div>
      ) : loadError ? (
        <Card className="rounded-2xl border border-destructive/20 bg-white">
          <CardContent className="space-y-4 p-6">
            <p role="alert" className="text-sm text-destructive">{loadError}</p>
            <Button type="button" variant="outline" onClick={() => { setIsLoading(true); void loadBookings(); }} className="rounded-full">Try again</Button>
          </CardContent>
        </Card>
      ) : bookings.length === 0 ? (
        <Card className="rounded-3xl border border-gold/30 bg-white py-12 text-center">
          <CardContent>
            <h3 className="font-serif text-2xl text-wine">No booking requests yet</h3>
            <p className="mt-2 text-sm text-muted-foreground">{filter === "all" ? "New customer requests will appear here." : `There are no ${filter} requests right now.`}</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {bookings.map((booking) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              isBusy={busyId === booking.id}
              onDecision={(status) => setDecision({ booking, status })}
            />
          ))}
        </div>
      )}

      {decision && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-wine/45 p-4 backdrop-blur-sm">
          <button type="button" aria-label="Close confirmation" onClick={() => setDecision(null)} className="absolute inset-0 z-0 cursor-default" />
          <section role="alertdialog" aria-modal="true" aria-labelledby="booking-confirm-title" className="relative z-10 w-full max-w-md rounded-3xl border border-gold/30 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <h3 id="booking-confirm-title" className="font-serif text-2xl text-wine">
                {decision.status === "accepted" ? "Accept this request?" : "Reject this request?"}
              </h3>
              <Button type="button" size="icon" variant="ghost" aria-label="Close confirmation" onClick={() => setDecision(null)} className="rounded-full"><X aria-hidden="true" /></Button>
            </div>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              {decision.booking.customer.name} requested {decision.booking.service.name} for {formatDate(decision.booking.eventDate)}.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <Button type="button" variant="outline" disabled={busyId === decision.booking.id} onClick={() => setDecision(null)} className="rounded-full">Cancel</Button>
              <Button type="button" variant={decision.status === "rejected" ? "destructive" : "default"} disabled={busyId === decision.booking.id} onClick={() => void processDecision()} className="rounded-full">
                {busyId === decision.booking.id ? <LoaderCircle aria-hidden="true" className="animate-spin" /> : decision.status === "accepted" ? <Check aria-hidden="true" /> : <X aria-hidden="true" />}
                {decision.status === "accepted" ? "Accept request" : "Reject request"}
              </Button>
            </div>
          </section>
        </div>
      )}
    </section>
  );
}

function BookingCard({
  booking,
  isBusy,
  onDecision,
}: {
  booking: VendorBooking;
  isBusy: boolean;
  onDecision: (status: "accepted" | "rejected") => void;
}) {
  const initials = booking.customer.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
  return (
    <Card className="rounded-2xl border border-gold/25 bg-white shadow-sm">
      <CardContent className="p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-blush font-semibold text-wine">
              {booking.customer.image ? <Image src={booking.customer.image} alt="" fill sizes="48px" unoptimized className="object-cover" /> : initials || "C"}
            </span>
            <div className="min-w-0">
              <h3 className="truncate font-semibold text-foreground">{booking.customer.name}</h3>
              <p className="truncate text-xs text-muted-foreground">{booking.customer.email}</p>
            </div>
          </div>
          <Badge variant="outline" className={`capitalize ${statusClass[booking.status]}`}>{booking.status}</Badge>
        </div>

        <div className="mt-5 flex items-center gap-3 rounded-xl bg-blush/55 p-3">
          {booking.service.image ? (
            <div className="relative size-14 shrink-0 overflow-hidden rounded-lg">
              <Image src={booking.service.image} alt="" fill sizes="56px" unoptimized className="object-cover" />
            </div>
          ) : <span className="size-14 shrink-0 rounded-lg bg-white" />}
          <div className="min-w-0">
            <p className="text-[0.65rem] font-semibold uppercase tracking-wide text-muted-foreground">Service</p>
            <p className="truncate font-serif text-lg text-wine">{booking.service.name}</p>
          </div>
        </div>

        <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
          <Detail label="Event date" value={formatDate(booking.eventDate)} />
          <Detail label="Event location" value={booking.eventLocation} />
          <div className="sm:col-span-2"><Detail label="Customer message" value={booking.message || "No message provided."} /></div>
        </dl>

        {booking.status === "pending" && (
          <div className="mt-5 flex flex-wrap items-center justify-end gap-2 border-t border-gold/20 pt-4">
            {isBusy && <span role="status" className="mr-auto inline-flex items-center gap-2 text-xs text-muted-foreground"><LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> Processing request</span>}
            <Button type="button" variant="outline" disabled={isBusy} onClick={() => onDecision("rejected")} className="rounded-full border-red-200 text-destructive hover:bg-red-50">
              <X aria-hidden="true" /> Reject
            </Button>
            <Button type="button" disabled={isBusy} onClick={() => onDecision("accepted")} className="rounded-full bg-primary text-white hover:bg-wine">
              <Check aria-hidden="true" /> Accept
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return <div><dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</dt><dd className="mt-1 whitespace-pre-wrap text-foreground">{value}</dd></div>;
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Date unavailable" : date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

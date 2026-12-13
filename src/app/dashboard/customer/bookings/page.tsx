"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { CalendarDays, Eye, LoaderCircle, MapPin, RefreshCw, X } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { apiRequest } from "@/lib/api-client";

type BookingStatus = "pending" | "accepted" | "rejected" | "cancelled";
type CustomerBooking = {
  id: string;
  service: { id: string; name: string; image: string | null };
  vendor: { id: string; name: string; businessName: string | null; email: string; image: string | null };
  eventDate: string;
  eventLocation: string;
  message: string;
  status: BookingStatus;
  createdAt: string;
};

const statusClass: Record<BookingStatus, string> = {
  pending: "border-amber-300 bg-amber-50 text-amber-800",
  accepted: "border-emerald-300 bg-emerald-50 text-emerald-800",
  rejected: "border-red-300 bg-red-50 text-red-800",
  cancelled: "border-gray-300 bg-gray-50 text-gray-700",
};

export default function CustomerBookingsPage() {
  const [bookings, setBookings] = useState<CustomerBooking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [busyId, setBusyId] = useState("");
  const [viewing, setViewing] = useState<CustomerBooking | null>(null);
  const [cancelling, setCancelling] = useState<CustomerBooking | null>(null);

  const loadBookings = useCallback(async () => {
    setIsLoading(true);
    setLoadError("");
    try {
      const result = await apiRequest<{ bookings: CustomerBooking[] }>("/api/customer/bookings");
      setBookings(result.bookings);
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "Could not load your bookings.";
      setLoadError(message);
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    apiRequest<{ bookings: CustomerBooking[] }>("/api/customer/bookings")
      .then((result) => { if (active) setBookings(result.bookings); })
      .catch((cause: unknown) => {
        const message = cause instanceof Error ? cause.message : "Could not load your bookings.";
        if (active) setLoadError(message);
      })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, []);

  async function cancelBooking() {
    if (!cancelling) return;
    setBusyId(cancelling.id);
    try {
      const result = await apiRequest<{ booking: CustomerBooking }>(`/api/customer/bookings/${cancelling.id}/cancel`, {
        method: "PATCH",
      });
      setBookings((current) => current.map((booking) => booking.id === cancelling.id ? result.booking : booking));
      setViewing((current) => current?.id === cancelling.id ? result.booking : current);
      setCancelling(null);
      toast.success("Booking request cancelled.");
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Could not cancel this booking request.");
    } finally {
      setBusyId("");
    }
  }

  return (
    <section className="space-y-6">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-gold-dark">Customer dashboard</p>
        <h2 className="mt-2 font-serif text-3xl text-foreground sm:text-4xl">My bookings</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Review event details and follow each vendor response.</p>
      </header>

      {isLoading ? (
        <div className="grid gap-4 xl:grid-cols-2" aria-label="Loading bookings">
          {Array.from({ length: 4 }, (_, index) => <div key={index} className="h-64 animate-pulse rounded-2xl bg-white/70" />)}
        </div>
      ) : loadError ? (
        <Card className="rounded-2xl border border-destructive/20 bg-white">
          <CardContent className="space-y-4 p-6">
            <p role="alert" className="text-sm text-destructive">{loadError}</p>
            <Button type="button" variant="outline" onClick={() => void loadBookings()} className="rounded-full">
              <RefreshCw aria-hidden="true" /> Try again
            </Button>
          </CardContent>
        </Card>
      ) : bookings.length === 0 ? (
        <Card className="rounded-3xl border border-gold/30 bg-white py-12 text-center">
          <CardContent>
            <h3 className="font-serif text-2xl text-wine">No booking requests yet</h3>
            <p className="mt-2 text-sm text-muted-foreground">Your service booking requests will appear here.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {bookings.map((booking) => (
            <Card key={booking.id} className="rounded-2xl border border-gold/25 bg-white shadow-sm">
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-blush font-semibold text-wine">
                      {booking.service.image
                        ? <Image src={booking.service.image} alt="" fill sizes="64px" unoptimized className="object-cover" />
                        : <CalendarDays aria-hidden="true" className="size-6" />}
                    </span>
                    <div className="min-w-0">
                      <h3 className="truncate font-serif text-xl text-wine">{booking.service.name}</h3>
                      <p className="mt-1 truncate text-sm text-muted-foreground">{booking.vendor.businessName || booking.vendor.name}</p>
                    </div>
                  </div>
                  <Badge variant="outline" className={`shrink-0 capitalize ${statusClass[booking.status]}`}>{booking.status}</Badge>
                </div>

                <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
                  <Detail label="Event date" value={formatDate(booking.eventDate)} />
                  <Detail label="Event location" value={booking.eventLocation} />
                  <Detail label="Vendor email" value={booking.vendor.email || "—"} />
                  <Detail label="Request date" value={formatDate(booking.createdAt)} />
                </dl>

                <div className="mt-5 flex flex-wrap justify-end gap-2 border-t border-gold/20 pt-4">
                  <Button type="button" variant="outline" onClick={() => setViewing(booking)} className="rounded-full">
                    <Eye aria-hidden="true" /> View booking details
                  </Button>
                  {booking.status === "pending" && (
                    <Button type="button" variant="destructive" disabled={busyId === booking.id} onClick={() => setCancelling(booking)} className="rounded-full">
                      {busyId === booking.id && <LoaderCircle aria-hidden="true" className="animate-spin" />}
                      Cancel request
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {viewing && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-wine/45 p-4 backdrop-blur-sm">
          <button type="button" aria-label="Close booking details" onClick={() => setViewing(null)} className="absolute inset-0 z-0 cursor-default" />
          <section role="dialog" aria-modal="true" aria-label="Booking details" className="relative z-10 max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-gold/30 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-gold-dark">Booking details</p>
                <h3 className="mt-1 font-serif text-2xl text-wine">{viewing.service.name}</h3>
              </div>
              <Button type="button" size="icon" variant="ghost" aria-label="Close booking details" onClick={() => setViewing(null)} className="shrink-0 rounded-full text-wine">
                <X aria-hidden="true" />
              </Button>
            </div>
            {viewing.service.image && (
              <div className="relative mt-5 h-48 overflow-hidden rounded-2xl bg-blush">
                <Image src={viewing.service.image} alt={viewing.service.name} fill sizes="(max-width: 640px) 100vw, 560px" unoptimized className="object-cover" />
              </div>
            )}
            <div className="mt-4"><Badge variant="outline" className={`capitalize ${statusClass[viewing.status]}`}>{viewing.status}</Badge></div>
            <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
              <Detail label="Vendor" value={viewing.vendor.businessName || viewing.vendor.name} />
              <Detail label="Vendor email" value={viewing.vendor.email || "—"} />
              <Detail label="Event date" value={formatDate(viewing.eventDate)} />
              <Detail label="Event location" value={viewing.eventLocation} />
              <Detail label="Booking request date" value={formatDate(viewing.createdAt)} />
              <div className="sm:col-span-2"><Detail label="Additional message" value={viewing.message || "No message provided."} /></div>
            </dl>
            <div className="mt-5 flex items-center gap-2 text-sm text-muted-foreground"><MapPin aria-hidden="true" className="size-4" />{viewing.eventLocation}</div>
          </section>
        </div>
      )}

      {cancelling && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-wine/45 p-4 backdrop-blur-sm">
          <button type="button" aria-label="Close cancellation confirmation" onClick={() => setCancelling(null)} className="absolute inset-0 z-0 cursor-default" />
          <section role="alertdialog" aria-modal="true" aria-labelledby="cancel-booking-title" className="relative z-10 w-full max-w-md rounded-3xl border border-gold/30 bg-white p-6 shadow-2xl">
            <h3 id="cancel-booking-title" className="font-serif text-2xl text-wine">Cancel booking request?</h3>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">Cancel your pending request for {cancelling.service.name}?</p>
            <div className="mt-6 flex justify-end gap-3">
              <Button type="button" variant="outline" disabled={busyId === cancelling.id} onClick={() => setCancelling(null)} className="rounded-full">Keep request</Button>
              <Button type="button" variant="destructive" disabled={busyId === cancelling.id} onClick={() => void cancelBooking()} className="rounded-full">
                {busyId === cancelling.id && <LoaderCircle aria-hidden="true" className="animate-spin" />} Cancel request
              </Button>
            </div>
          </section>
        </div>
      )}
    </section>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className="mt-1 break-words text-foreground">{value}</dd>
    </div>
  );
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Date unavailable" : date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

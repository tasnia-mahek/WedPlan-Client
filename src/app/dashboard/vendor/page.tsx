"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { BriefcaseBusiness, CheckCircle2, Clock3, Crown, RefreshCw, UsersRound } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { apiRequest } from "@/lib/api-client";

type Overview = {
  totalServices: number;
  activeServices: number;
  pendingBookingRequests: number;
  acceptedBookings: number;
  currentPlan: "free" | "premium";
};

const cards = [
  { key: "totalServices", label: "Total Services", detail: "All your service listings", Icon: BriefcaseBusiness },
  { key: "activeServices", label: "Active Services", detail: "Approved and available", Icon: CheckCircle2 },
  { key: "pendingBookingRequests", label: "Pending Booking Requests", detail: "Waiting for your response", Icon: Clock3 },
  { key: "acceptedBookings", label: "Accepted Bookings", detail: "Requests you have accepted", Icon: UsersRound },
] as const;

export default function VendorDashboardPage() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOverview = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      setOverview(await apiRequest<Overview>("/api/vendor/overview"));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load your overview.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    apiRequest<Overview>("/api/vendor/overview")
      .then((result) => { if (active) setOverview(result); })
      .catch((cause: unknown) => { if (active) setError(cause instanceof Error ? cause.message : "Could not load your overview."); })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, []);

  return (
    <section className="space-y-7">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-gold-dark">Vendor dashboard</p>
          <h2 className="mt-2 font-serif text-3xl text-foreground sm:text-4xl">Your overview</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">A quick view of your WedPlan services and booking activity.</p>
        </div>
        <Button nativeButton={false} render={<Link href="/dashboard/vendor/add-service" />} className="h-10 w-fit rounded-full bg-primary px-4 text-white hover:bg-wine">
          Add a service
        </Button>
      </header>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-label="Loading overview">
          {Array.from({ length: 5 }, (_, index) => <div key={index} className="h-36 animate-pulse rounded-2xl bg-white/70" />)}
        </div>
      ) : error ? (
        <Card className="rounded-2xl border border-destructive/20 bg-white">
          <CardContent className="space-y-4 p-6">
            <p role="alert" className="text-sm text-destructive">{error}</p>
            <Button type="button" variant="outline" onClick={() => void loadOverview()} className="rounded-full"><RefreshCw aria-hidden="true" /> Try again</Button>
          </CardContent>
        </Card>
      ) : overview ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {cards.map(({ key, label, detail, Icon }) => (
            <Card key={key} className="rounded-2xl border border-gold/25 bg-white shadow-sm">
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-muted-foreground">{label}</p>
                    <p className="mt-3 font-serif text-4xl text-wine">{overview[key]}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{detail}</p>
                  </div>
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-blush text-wine"><Icon aria-hidden="true" className="size-5" /></span>
                </div>
              </CardContent>
            </Card>
          ))}
          <Card className="rounded-2xl border border-gold/35 bg-white shadow-sm">
            <CardContent className="flex h-full items-center justify-between gap-3 p-5">
              <div>
                <p className="text-sm font-semibold text-muted-foreground">Current Subscription Plan</p>
                <p className="mt-3 font-serif text-3xl capitalize text-wine">{overview.currentPlan}</p>
                {overview.currentPlan === "premium" && <Badge className="mt-2 border-0 bg-gold/20 text-gold-dark"><Crown aria-hidden="true" /> Premium Vendor</Badge>}
                <Link href="/dashboard/vendor/subscription" className="mt-3 block text-xs font-semibold text-primary underline-offset-2 hover:underline">View plan details</Link>
              </div>
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-blush text-wine"><Crown aria-hidden="true" className="size-5" /></span>
            </CardContent>
          </Card>
        </div>
      ) : null}
    </section>
  );
}

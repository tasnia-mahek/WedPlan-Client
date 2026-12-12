"use client";

import { useCallback, useEffect, useState } from "react";
import { BriefcaseBusiness, CreditCard, Users, UserRound, Clock3, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { apiRequest } from "@/lib/api-client";

type AdminOverview = {
  totalUsers: number;
  totalVendors: number;
  totalCustomers: number;
  totalServices: number;
  pendingServices: number;
  totalTransactions: number;
};

const statistics = [
  { key: "totalUsers", label: "Registered Users", Icon: Users },
  { key: "totalVendors", label: "Vendors", Icon: BriefcaseBusiness },
  { key: "totalCustomers", label: "Customers", Icon: UserRound },
  { key: "totalServices", label: "Services", Icon: BriefcaseBusiness },
  { key: "pendingServices", label: "Pending Services", Icon: Clock3 },
  { key: "totalTransactions", label: "Transactions", Icon: CreditCard },
] as const;

export default function AdminDashboardPage() {
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOverview = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      setOverview(await apiRequest<AdminOverview>("/api/admin/overview"));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load the admin overview.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    apiRequest<AdminOverview>("/api/admin/overview")
      .then((result) => { if (active) setOverview(result); })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : "Could not load the admin overview.");
      })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, []);

  return (
    <section className="space-y-7">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-gold-dark">Admin dashboard</p>
        <h2 className="mt-2 font-serif text-3xl text-foreground sm:text-4xl">Platform overview</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Review activity across WedPlan and manage its members.</p>
      </header>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-label="Loading overview">
          {Array.from({ length: 6 }, (_, index) => <div key={index} className="h-36 animate-pulse rounded-2xl bg-white/70" />)}
        </div>
      ) : error ? (
        <Card className="rounded-2xl border border-destructive/20 bg-white">
          <CardContent className="space-y-4 p-6">
            <p role="alert" className="text-sm text-destructive">{error}</p>
            <Button type="button" variant="outline" onClick={() => void loadOverview()} className="rounded-full">
              <RefreshCw aria-hidden="true" /> Try again
            </Button>
          </CardContent>
        </Card>
      ) : overview ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {statistics.map(({ key, label, Icon }) => (
            <Card key={key} className="rounded-2xl border border-gold/25 bg-white shadow-sm">
              <CardContent className="flex items-start justify-between gap-3 p-5">
                <div>
                  <p className="text-sm font-semibold text-muted-foreground">{label}</p>
                  <p className="mt-3 font-serif text-4xl text-wine">{overview[key]}</p>
                </div>
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-blush text-wine">
                  <Icon aria-hidden="true" className="size-5" />
                </span>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : null}
    </section>
  );
}
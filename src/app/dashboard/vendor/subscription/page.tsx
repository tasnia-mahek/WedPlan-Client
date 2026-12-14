"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Crown, LoaderCircle, RefreshCw, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { apiRequest } from "@/lib/api-client";

type Subscription = {
  currentPlan: "free" | "premium";
  subscriptionExpiresAt: string | null;
  activeServices: number;
  limit: number | null;
};

const freeFeatures = ["Maximum 3 Active Services", "Basic Vendor Dashboard", "Booking Request Management"];
const premiumFeatures = ["Unlimited Active Services", "Premium Vendor Badge", "All Free Plan Features"];

export default function VendorSubscriptionPage() {
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCheckoutLoading, setIsCheckoutLoading] = useState(false);
  const [error, setError] = useState("");

  const loadSubscription = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      setSubscription(await apiRequest<Subscription>("/api/vendor/subscription"));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load your subscription.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    apiRequest<Subscription>("/api/vendor/subscription")
      .then((result) => { if (active) setSubscription(result); })
      .catch((cause: unknown) => { if (active) setError(cause instanceof Error ? cause.message : "Could not load your subscription."); })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, []);

  async function startUpgrade() {
    setIsCheckoutLoading(true);
    try {
      const { url } = await apiRequest<{ url: string }>("/api/vendor/subscription/checkout", { method: "POST" });
      const checkoutUrl = new URL(url);
      if (checkoutUrl.protocol !== "https:" || checkoutUrl.hostname !== "checkout.stripe.com") {
        throw new Error("Stripe returned an invalid Checkout URL.");
      }
      window.location.assign(checkoutUrl.toString());
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Could not start Stripe Checkout.");
      setIsCheckoutLoading(false);
    }
  }

  return (
    <section className="space-y-7">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-gold-dark">Vendor dashboard</p>
        <h2 className="mt-2 font-serif text-3xl text-foreground sm:text-4xl">Subscription</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Choose the plan that fits your growing wedding business.</p>
      </header>

      {isLoading ? (
        <div className="grid gap-5 lg:grid-cols-2" aria-label="Loading subscription">
          <div className="h-96 animate-pulse rounded-3xl bg-white/70" />
          <div className="h-96 animate-pulse rounded-3xl bg-white/70" />
        </div>
      ) : error ? (
        <Card className="rounded-2xl border border-destructive/20 bg-white">
          <CardContent className="space-y-4 p-6">
            <p role="alert" className="text-sm text-destructive">{error}</p>
            <Button type="button" variant="outline" onClick={() => void loadSubscription()} className="rounded-full"><RefreshCw aria-hidden="true" /> Try again</Button>
          </CardContent>
        </Card>
      ) : subscription ? (
        <>
          {subscription.currentPlan === "free" && (
            <p className="rounded-xl border border-gold/30 bg-white px-4 py-3 text-sm font-semibold text-wine">
              {subscription.activeServices} of 3 active services used
            </p>
          )}
          {subscription.currentPlan === "premium" && subscription.subscriptionExpiresAt && (
            <p className="rounded-xl border border-gold/30 bg-white px-4 py-3 text-sm text-wine">
              Premium plan expires {new Date(subscription.subscriptionExpiresAt).toLocaleDateString()}.
            </p>
          )}

          <div className="grid gap-5 lg:grid-cols-2">
            <PlanCard
              title="Free"
              description="A simple way to start listing your services."
              features={freeFeatures}
              isCurrent={subscription.currentPlan === "free"}
              price="Free"
              onUpgrade={undefined}
            />
            <PlanCard
              title="Premium"
              description="More room to grow your wedding business."
              features={premiumFeatures}
              isCurrent={subscription.currentPlan === "premium"}
              price="Premium"
              onUpgrade={() => void startUpgrade()}
              isCheckoutLoading={isCheckoutLoading}
            />
          </div>
        </>
      ) : null}
    </section>
  );
}

function PlanCard({
  title,
  description,
  features,
  isCurrent,
  price,
  onUpgrade,
  isCheckoutLoading = false,
}: {
  title: "Free" | "Premium";
  description: string;
  features: string[];
  isCurrent: boolean;
  price: string;
  onUpgrade?: () => void;
  isCheckoutLoading?: boolean;
}) {
  const isPremium = title === "Premium";
  return (
    <Card className={`relative rounded-3xl border bg-white shadow-sm ${isCurrent ? "border-primary ring-2 ring-primary/15" : "border-gold/25"}`}>
      {isCurrent && <Badge className="absolute right-5 top-5 border-0 bg-primary text-white">Current plan</Badge>}
      <CardHeader>
        <div className="flex items-center gap-3">
          <span className={`flex size-11 items-center justify-center rounded-full ${isPremium ? "bg-gold/20 text-gold-dark" : "bg-blush text-wine"}`}>
            {isPremium ? <Crown aria-hidden="true" /> : <Sparkles aria-hidden="true" />}
          </span>
          <div>
            <CardTitle className="font-serif text-2xl text-wine">{title}</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">{description}</p>
          </div>
        </div>
        <p className="mt-5 font-serif text-3xl text-wine">{price}</p>
      </CardHeader>
      <CardContent>
        <ul className="space-y-3">
          {features.map((feature) => (
            <li key={feature} className="flex items-start gap-2 text-sm text-foreground">
              <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-olive" /> {feature}
            </li>
          ))}
        </ul>
        {isPremium && (
          <Button type="button" disabled={isCurrent || isCheckoutLoading} onClick={onUpgrade} className="mt-7 h-11 w-full rounded-full bg-primary text-white hover:bg-wine">
            {isCheckoutLoading ? <><LoaderCircle aria-hidden="true" className="animate-spin" /> Redirecting to Stripe...</> : isCurrent ? "Current plan" : "Upgrade to Premium"}
          </Button>
        )}
        {!isPremium && isCurrent && <p className="mt-7 rounded-full bg-blush px-4 py-2.5 text-center text-sm font-semibold text-wine">Current plan</p>}
      </CardContent>
    </Card>
  );
}

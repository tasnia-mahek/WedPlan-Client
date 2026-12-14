"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ServiceCard } from "@/components/services/service-card";
import { apiRequest } from "@/lib/api-client";
import type { Service } from "@/lib/service-types";

export function FeaturedServicesFeed() {
  const [services, setServices] = useState<Service[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const result = await apiRequest<{ services: Service[] }>("/api/services");
      setServices(result.services.slice(0, 6));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load featured services.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    apiRequest<{ services: Service[] }>("/api/services")
      .then((result) => { if (active) setServices(result.services.slice(0, 6)); })
      .catch((cause: unknown) => { if (active) setError(cause instanceof Error ? cause.message : "Could not load featured services."); })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, []);

  if (isLoading) {
    return (
      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading featured services">
        {Array.from({ length: 6 }, (_, index) => (
          <Card key={index} className="animate-pulse gap-0 overflow-hidden rounded-2xl border border-gold/30 p-0">
            <div className="aspect-[4/3] bg-gold/15" />
            <div className="space-y-3 p-5"><div className="h-3 w-32 rounded bg-gold/20" /><div className="h-6 w-3/4 rounded bg-gold/20" /><div className="h-10 rounded-full bg-gold/15" /></div>
          </Card>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div role="alert" className="mt-8 rounded-2xl border border-destructive/20 bg-background p-6 text-center">
        <p className="text-sm text-destructive">{error}</p>
        <Button type="button" variant="outline" onClick={() => void reload()} className="mt-4 rounded-full"><RefreshCw aria-hidden="true" /> Try again</Button>
      </div>
    );
  }

  if (services.length === 0) {
    return (
      <div className="mt-8 rounded-2xl border border-dashed border-gold/40 bg-background px-6 py-10 text-center">
        <h3 className="font-serif text-xl text-wine">No featured services are available</h3>
        <p className="mt-2 text-sm text-muted-foreground">Approved and available vendor services will appear here when they are listed.</p>
      </div>
    );
  }

  return (
    <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {services.map((service, index) => <ServiceCard key={service.id} service={service} index={index} />)}
    </div>
  );
}

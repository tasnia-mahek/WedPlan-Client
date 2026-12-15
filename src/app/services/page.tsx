import type { Metadata } from "next";
import { Suspense } from "react";
import { ServiceCard } from "@/components/services/service-card";
import { ServicesEmptyState } from "@/components/services/services-empty-state";
import { ServicesFilterBar } from "@/components/services/services-filter-bar";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteNavbar } from "@/components/layout/site-navbar";
import { SERVICE_CATEGORIES } from "@/lib/constants";
import { getServerApiUrl } from "@/lib/server-api-url";
import type { Service } from "@/lib/service-types";

export const metadata: Metadata = {
  title: "Browse Wedding Services | WedPlan",
  description: "Search and compare trusted wedding services across Bangladesh.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function ServicesPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const search = firstParam(params.search)?.trim() ?? "";
  const categorySlug = firstParam(params.category) ?? "";
  const location = firstParam(params.location) ?? "";
  const sort = firstParam(params.sort) ?? "newest";
  const categoryName = SERVICE_CATEGORIES.find((item) => item.slug === categorySlug)?.name;
  const query = new URLSearchParams();
  if (search) query.set("search", search);
  if (categoryName) query.set("category", categoryName);
  if (location) query.set("location", location);
  if (sort === "price-asc") query.set("sort", "asc");
  if (sort === "price-desc") query.set("sort", "desc");
  let result: { services: Service[] } = { services: [] };
  if (!categorySlug || categoryName) {
    const response = await fetch(
      `${getServerApiUrl()}/api/services${query.size ? `?${query}` : ""}`,
      { cache: "no-store" },
    );
    if (!response.ok) {
      throw new Error(`Services request failed with status ${response.status}.`);
    }
    result = await response.json() as { services: Service[] };
  }
  const visibleServices = result.services;

  return (
    <>
      <SiteNavbar variant="light" />
      <main className="min-h-screen bg-background pb-16 pt-10 sm:pb-20 sm:pt-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <header className="mb-8">
            <p className="text-xs font-bold uppercase text-gold-dark">Find your wedding team</p>
            <h1 className="mt-3 font-serif text-4xl leading-tight text-foreground sm:text-5xl">Browse <span className="italic text-wine">Wedding Services</span></h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">Explore trusted local professionals and find the right fit for your celebration.</p>
          </header>

          <Suspense fallback={<div aria-hidden="true" className="h-24 animate-pulse rounded-3xl border border-gold/30 bg-white" />}>
            <ServicesFilterBar />
          </Suspense>

          <div className="mb-5 mt-8 flex items-center justify-between">
            <p aria-live="polite" className="text-sm font-medium text-muted-foreground">Showing {visibleServices.length} {visibleServices.length === 1 ? "service" : "services"}</p>
          </div>

          {visibleServices.length ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {visibleServices.map((service, index) => <ServiceCard key={service.id} service={service} index={index} />)}
            </div>
          ) : <ServicesEmptyState />}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
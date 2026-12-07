"use client";

import { useState, type FormEvent } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SERVICE_CATEGORIES, SERVICE_LOCATIONS } from "@/lib/constants";

const inputClass = "h-11 min-w-0 rounded-full border border-gold/45 bg-white px-4 text-sm text-foreground outline-none transition focus-visible:ring-2 focus-visible:ring-primary/30";

export function ServiceFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const hasActiveFilters = Boolean(
    searchParams.get("search") ||
    searchParams.get("category") ||
    searchParams.get("location") ||
    (searchParams.get("sort") && searchParams.get("sort") !== "newest"),
  );

  function updateParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    updateParam("search", search.trim());
  }

  function clearFilters() {
    setSearch("");
    router.push(pathname, { scroll: false });
  }

  return (
    <Card className="rounded-3xl border border-gold/40 p-4 shadow-sm sm:p-5">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(220px,1.5fr)_repeat(3,minmax(150px,1fr))_auto]">
        <form onSubmit={handleSearch} className="relative">
          <label htmlFor="service-search" className="sr-only">Search services by name</label>
          <input id="service-search" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search services" className={`${inputClass} w-full pr-12`} />
          <button type="submit" aria-label="Search services" className="absolute right-1 top-1 flex size-9 items-center justify-center rounded-full text-wine transition hover:bg-secondary"><Search aria-hidden="true" className="size-4" /></button>
        </form>
        <div>
          <label htmlFor="service-category" className="sr-only">Category</label>
          <select id="service-category" value={searchParams.get("category") ?? ""} onChange={(event) => updateParam("category", event.target.value)} className={`${inputClass} w-full`}>
            <option value="">All categories</option>
            {SERVICE_CATEGORIES.map((category) => <option key={category.slug} value={category.slug}>{category.name}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="service-location" className="sr-only">Location</label>
          <select id="service-location" value={searchParams.get("location") ?? ""} onChange={(event) => updateParam("location", event.target.value)} className={`${inputClass} w-full`}>
            <option value="">All locations</option>
            {SERVICE_LOCATIONS.map((location) => <option key={location} value={location}>{location}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="service-sort" className="sr-only">Sort services</label>
          <select id="service-sort" value={searchParams.get("sort") ?? "newest"} onChange={(event) => updateParam("sort", event.target.value === "newest" ? "" : event.target.value)} className={`${inputClass} w-full`}>
            <option value="newest">Newest first</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
        {hasActiveFilters && (
          <Button type="button" variant="ghost" className="h-11 justify-center rounded-full px-3 text-wine hover:bg-secondary" onClick={clearFilters}>
            <X aria-hidden="true" className="size-4" />Clear filters
          </Button>
        )}
      </div>
    </Card>
  );
}
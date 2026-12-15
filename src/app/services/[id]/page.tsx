import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ChevronRight, Crown, MapPin, UserRound } from "lucide-react";
import { Reveal } from "@/components/home/reveal";
import { BookingForm } from "@/components/services/booking-form";
import { ServiceGallery } from "@/components/services/service-gallery";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteNavbar } from "@/components/layout/site-navbar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { getServerSession } from "@/lib/server-auth";
import { getServerApiUrl } from "@/lib/server-api-url";
import type { Service } from "@/lib/service-types";

type PageProps = { params: Promise<{ id: string }> };

async function getPublicService(id: string): Promise<Service | null> {
  const response = await fetch(
    `${getServerApiUrl()}/api/services/${encodeURIComponent(id)}`,
    { cache: "no-store" },
  );
  if (response.status === 400 || response.status === 404) return null;
  if (!response.ok) {
    throw new Error(`Service request failed with status ${response.status}.`);
  }
  const result = await response.json() as { service: Service };
  return result.service;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const service = await getPublicService(id);
  if (!service) {
    return { title: "Service not found | WedPlan", description: "This wedding service is unavailable." };
  }

  return {
    title: `${service.name} | WedPlan`,
    description: service.description,
  };
}

export default function ServiceDetailsPage({ params }: PageProps) {
  return (
    <>
      <SiteNavbar variant="light" />
      <Suspense fallback={<ServiceDetailsLoading />}>
        <ServiceDetailsContent params={params} />
      </Suspense>
      <SiteFooter />
    </>
  );
}

async function ServiceDetailsContent({ params }: PageProps) {
  const { id } = await params;
  const session = await getServerSession();
  if (!session?.user) {
    redirect(`/sign-in?callbackUrl=${encodeURIComponent(`/services/${id}`)}`);
  }
  if (session.user.isBlocked) redirect("/blocked");

  const service = await getPublicService(id);
  if (!service) notFound();

  return (
    <main className="min-h-screen bg-background pb-16 pt-8 sm:pb-20 sm:pt-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
          <Link href="/" className="transition hover:text-wine">Home</Link>
          <ChevronRight aria-hidden="true" className="size-4" />
          <Link href="/services" className="transition hover:text-wine">Browse Services</Link>
          <ChevronRight aria-hidden="true" className="size-4" />
          <span aria-current="page" className="max-w-56 truncate text-foreground">{service.name}</span>
        </nav>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1.55fr)_minmax(320px,0.8fr)] lg:gap-10">
          <div className="min-w-0 space-y-7">
            <Reveal><ServiceGallery service={service} /></Reveal>
            <Reveal>
              <section aria-labelledby="service-description-heading">
                <h2 id="service-description-heading" className="font-serif text-2xl text-foreground">About this service</h2>
                <p className="mt-3 max-w-3xl text-sm leading-7 text-muted-foreground">{service.description}</p>
              </section>
            </Reveal>
            <Reveal>
              <Card className="rounded-3xl border border-gold/40 p-5 shadow-none sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="flex size-12 items-center justify-center rounded-full bg-olive/10 text-olive"><UserRound aria-hidden="true" className="size-5" /></span>
                    <div>
                      <p className="text-xs text-muted-foreground">Vendor</p>
                      <h2 className="font-serif text-xl text-foreground">{service.vendorName}</h2>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {service.isPremium && <Badge className="h-auto gap-1.5 bg-wine px-3 py-1.5 text-white"><Crown aria-hidden="true" className="size-3.5" />Premium Vendor</Badge>}
                  </div>
                </div>
              </Card>
            </Reveal>
          </div>

          <div className="min-w-0 space-y-5 lg:sticky lg:top-6">
            <Reveal>
              <Card className="rounded-3xl border border-gold/40 p-5 shadow-none sm:p-6">
                <Badge variant="outline" className="h-auto border-gold/70 bg-secondary px-3 py-1.5 text-gold-dark">{service.category}</Badge>
                <h1 className="mt-4 font-serif text-3xl leading-tight text-foreground sm:text-4xl">{service.name}</h1>
                <p className="mt-5 font-serif text-3xl text-wine">৳ {service.price.toLocaleString("en-IN")}</p>
                <div className="mt-5 space-y-3 border-t border-border pt-5 text-sm text-muted-foreground">
                  <p className="flex items-center gap-2"><MapPin aria-hidden="true" className="size-4 text-gold-dark" />{service.location}</p>
                  <p className="flex items-center gap-2"><UserRound aria-hidden="true" className="size-4 text-gold-dark" />{service.vendorName}</p>
                </div>
              </Card>
            </Reveal>
            <Reveal delay={0.05}>
              <BookingForm serviceId={service.id} serviceVendorId={service.vendorId} />
            </Reveal>
          </div>
        </div>

        <Link href="/services" className="mt-9 inline-flex items-center gap-2 text-sm font-semibold text-wine transition hover:text-primary">← Back to services</Link>
      </div>
    </main>
  );
}

function ServiceDetailsLoading() {
  return (
    <main aria-label="Loading service details" className="min-h-screen bg-background pb-16 pt-8 sm:pb-20 sm:pt-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <div className="mb-6 h-4 w-64 animate-pulse rounded bg-gold/20" />
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1.55fr)_minmax(320px,0.8fr)] lg:gap-10">
          <div className="space-y-5">
            <Card className="aspect-4/3 animate-pulse rounded-3xl border border-gold/30 bg-gold/15 p-0" />
            <Card className="h-28 animate-pulse rounded-3xl border border-gold/30 p-5"><div className="h-5 w-48 rounded bg-gold/20" /></Card>
          </div>
          <div className="space-y-5">
            <Card className="h-52 animate-pulse rounded-3xl border border-gold/30 p-5"><div className="h-6 w-56 rounded bg-gold/20" /></Card>
            <Card className="h-80 animate-pulse rounded-3xl border border-gold/30 p-5"><div className="h-6 w-48 rounded bg-gold/20" /></Card>
          </div>
        </div>
      </div>
    </main>
  );
}
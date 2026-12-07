import Link from "next/link";
import {
  Building2,
  CalendarCheck,
  Camera,
  Crown,
  Flower2,
  MapPin,
  Shirt,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
  UtensilsCrossed,
  UserRound,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Reveal } from "@/components/home/reveal";
import { featuredServices } from "@/lib/placeholder-data";

const categories: { name: string; slug: string; icon: LucideIcon }[] = [
  { name: "Photography & Videography", slug: "photography-videography", icon: Camera },
  { name: "Wedding Venues", slug: "wedding-venues", icon: Building2 },
  { name: "Decoration & Florist", slug: "decoration-florist", icon: Flower2 },
  { name: "Catering Services", slug: "catering-services", icon: UtensilsCrossed },
  { name: "Makeup & Styling", slug: "makeup-styling", icon: Sparkles },
  { name: "Wedding Fashion", slug: "wedding-fashion", icon: Shirt },
];

const benefits: { title: string; description: string; icon: LucideIcon }[] = [
  { title: "Verified vendors", description: "Every service is reviewed and approved by an admin before it appears.", icon: ShieldCheck },
  { title: "Easy booking requests", description: "Send your event date and location, then track the status from your dashboard.", icon: CalendarCheck },
  { title: "Compare in one place", description: "Search by name, category and location, and sort by price.", icon: SlidersHorizontal },
  { title: "Premium for vendors", description: "Vendors can upgrade to publish unlimited services and earn a Premium badge.", icon: Crown },
];

const reviews = [
  {
    name: "Nusrat Jahan",
    booked: "Booked a photographer",
    quote: "I compared five photographers in one evening and sent a request the same night. The vendor replied the next morning, and the photos were beautiful.",
  },
  {
    name: "Tahmid Rahman",
    booked: "Booked a wedding venue",
    quote: "Being able to filter by location and price saved us so much time. Tracking the request from my dashboard meant no more chasing phone calls.",
  },
  {
    name: "Samira Chowdhury",
    booked: "Booked makeup and styling",
    quote: "Everything was in one place, from my makeup artist to my outfit. It felt organized, not stressful, which is rare for wedding planning.",
  },
];

function SectionHeading({ eyebrow, first, italic }: { eyebrow: string; first: string; italic: string }) {
  return (
    <div>
      <p className="text-xs font-bold uppercase text-gold-dark">{eyebrow}</p>
      <h2 className="mt-3 font-serif text-3xl leading-tight text-foreground sm:text-4xl">
        {first} <span className="italic text-wine">{italic}</span>
      </h2>
    </div>
  );
}

export function CategoriesSection() {
  return (
    <section className="bg-background py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <Reveal><SectionHeading eyebrow="Browse by category" first="Wedding Service" italic="Categories" /></Reveal>
        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-6">
          {categories.map(({ name, slug, icon: Icon }, index) => (
            <Reveal key={slug} delay={index * 0.05} hoverLift>
              <Link href={`/services?category=${slug}`} className="block h-full rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
                <Card className="h-full min-h-40 items-center justify-center gap-4 rounded-3xl border border-gold/40 px-3 py-6 text-center shadow-none transition-shadow hover:shadow-md">
                  <span className="flex size-12 items-center justify-center rounded-full bg-olive/10 text-olive"><Icon aria-hidden="true" className="size-5" /></span>
                  <span className="max-w-36 text-sm font-semibold leading-5 text-foreground">{name}</span>
                </Card>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FeaturedServicesSection() {
  return (
    <section className="bg-white py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <Reveal><SectionHeading eyebrow="Hand-picked" first="Featured" italic="Wedding Services" /></Reveal>
          <Button nativeButton={false} role="link" variant="outline" className="h-10 w-fit rounded-full border-gold/60 px-5 text-wine hover:bg-secondary" render={<Link href="/services">Browse all services</Link>} />
        </div>
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featuredServices.map((service, index) => (
            <Reveal key={service.id} delay={index * 0.06} hoverLift>
              <Card className="h-full gap-0 rounded-2xl border border-gold/35 py-0 shadow-sm transition-shadow hover:shadow-lg">
                <div className="relative aspect-[4/3] overflow-hidden rounded-t-2xl bg-blush">
                  {service.image ? (
                    <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${service.image})` }} />
                  ) : (
                    <div className="flex h-full items-center justify-center text-gold/70"><Camera aria-hidden="true" className="size-10 stroke-[1.25]" /></div>
                  )}
                  <Badge variant="secondary" className="absolute left-4 top-4 h-auto border border-gold/70 bg-secondary px-3 py-1 text-xs text-gold-dark">Featured</Badge>
                </div>
                <CardContent className="flex flex-1 flex-col p-5">
                  <p className="text-[0.68rem] font-bold uppercase text-muted-foreground">{service.category}</p>
                  <h3 className="mt-2 font-serif text-xl leading-snug text-foreground">{service.name}</h3>
                  <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5"><MapPin aria-hidden="true" className="size-3.5 text-gold-dark" />{service.location}</span>
                    <span className="inline-flex items-center gap-1.5"><UserRound aria-hidden="true" className="size-3.5 text-gold-dark" />{service.vendorName}</span>
                  </div>
                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-border pt-4">
                    <span className="rounded-full bg-secondary px-3 py-2 text-xs font-semibold text-wine">From ৳ {service.price.toLocaleString("en-IN")}</span>
                    <Button nativeButton={false} role="link" size="sm" variant="outline" className="rounded-full border-gold/60 px-3 text-wine hover:bg-secondary" render={<Link href={`/services/${service.id}`}>View Details</Link>} />
                  </div>
                </CardContent>
              </Card>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function WhyWedPlanSection() {
  return (
    <section className="bg-background py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <Reveal><SectionHeading eyebrow="Why choose WedPlan?" first="Planning," italic="without the stress" /></Reveal>
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map(({ title, description, icon: Icon }, index) => (
            <Reveal key={title} delay={index * 0.07}>
              <Card className="h-full gap-4 rounded-2xl border border-gold/35 p-5 shadow-none">
                <span className="flex size-11 items-center justify-center rounded-full bg-olive/10 text-olive"><Icon aria-hidden="true" className="size-5" /></span>
                <div>
                  <h3 className="font-serif text-lg text-foreground">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
                </div>
              </Card>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ReviewsSection() {
  return (
    <section className="bg-white py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <Reveal><SectionHeading eyebrow="Customer reviews" first="Loved by" italic="happy couples" /></Reveal>
        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
          {reviews.map(({ name, booked, quote }, index) => (
            <Reveal key={name} delay={index * 0.08}>
              <Card className="h-full gap-5 rounded-2xl border border-gold/35 p-5 shadow-none sm:p-6">
                <div role="img" aria-label="5 out of 5 stars" className="flex gap-1 text-gold-dark">
                  {Array.from({ length: 5 }, (_, starIndex) => <Star key={starIndex} aria-hidden="true" className="size-4 fill-current" />)}
                </div>
                <blockquote className="flex-1 text-sm leading-6 text-muted-foreground">“{quote}”</blockquote>
                <div className="flex items-center gap-3 border-t border-border pt-4">
                  <span aria-hidden="true" className="flex size-10 items-center justify-center rounded-full bg-wine font-serif text-sm text-white">{name.charAt(0)}</span>
                  <div>
                    <p className="text-sm font-semibold text-foreground">{name}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{booked}</p>
                  </div>
                </div>
              </Card>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
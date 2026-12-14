import Link from "next/link";
import {
  Building2,
  CalendarCheck,
  Camera,
  Crown,
  Flower2,
  Search,
  Shirt,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  UtensilsCrossed,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { SERVICE_CATEGORIES } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Reveal } from "@/components/home/reveal";
import { FeaturedServicesFeed } from "@/components/home/featured-services-feed";

const categoryIcons: Record<string, LucideIcon> = {
  "photography-videography": Camera,
  "wedding-venues": Building2,
  "decoration-florist": Flower2,
  "catering-services": UtensilsCrossed,
  "makeup-styling": Sparkles,
  "wedding-fashion": Shirt,
};

const benefits: { title: string; description: string; icon: LucideIcon }[] = [
  { title: "Verified vendors", description: "Every service is reviewed and approved by an admin before it appears.", icon: ShieldCheck },
  { title: "Easy booking requests", description: "Send your event date and location, then track the status from your dashboard.", icon: CalendarCheck },
  { title: "Compare in one place", description: "Search by name, category and location, and sort by price.", icon: SlidersHorizontal },
  { title: "Premium for vendors", description: "Vendors can upgrade to publish unlimited services and earn a Premium badge.", icon: Crown },
];

const planningSteps = [
  { title: "Explore services", description: "Search and compare approved wedding professionals by category, location, and price.", icon: Search },
  { title: "Send a request", description: "Choose an available service and share your event date, location, and message.", icon: CalendarCheck },
  { title: "Track your booking", description: "Follow your request status from your customer dashboard.", icon: SlidersHorizontal },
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
          {SERVICE_CATEGORIES.map(({ name, slug }, index) => {
            const Icon = categoryIcons[slug];
            return (
            <Reveal key={slug} delay={index * 0.05} hoverLift>
              <Link href={`/services?category=${slug}`} className="block h-full rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
                <Card className="h-full min-h-40 items-center justify-center gap-4 rounded-3xl border border-gold/40 px-3 py-6 text-center shadow-none transition-shadow hover:shadow-md">
                  <span className="flex size-12 items-center justify-center rounded-full bg-olive/10 text-olive"><Icon aria-hidden="true" className="size-5" /></span>
                  <span className="max-w-36 text-sm font-semibold leading-5 text-foreground">{name}</span>
                </Card>
              </Link>
            </Reveal>
            );
          })}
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
        <FeaturedServicesFeed />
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

export function HowWedPlanWorksSection() {
  return (
    <section className="bg-white py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <Reveal><SectionHeading eyebrow="How WedPlan works" first="A simple path to" italic="your wedding team" /></Reveal>
        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
          {planningSteps.map(({ title, description, icon: Icon }, index) => (
            <Reveal key={title} delay={index * 0.08}>
              <Card className="h-full gap-4 rounded-2xl border border-gold/35 p-5 shadow-none sm:p-6">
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
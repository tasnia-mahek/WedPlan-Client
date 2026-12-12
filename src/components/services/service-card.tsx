import Image from "next/image";
import Link from "next/link";
import { Camera, MapPin, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Reveal } from "@/components/home/reveal";
import type { Service } from "@/lib/service-types";

export function ServiceCard({ service, index }: { service: Service; index: number }) {
  return (
    <Reveal delay={index * 0.05} hoverLift>
      <Card className="h-full gap-0 rounded-3xl border border-gold/40 py-0 shadow-sm transition-shadow hover:shadow-md">
        <div className="relative aspect-[4/3] overflow-hidden rounded-t-3xl bg-blush">
          {service.images[0] ? (
            <Image src={service.images[0]} alt={service.name} fill unoptimized sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center text-gold/70"><Camera aria-hidden="true" className="size-10 stroke-[1.25]" /></div>
          )}
        </div>
        <CardContent className="flex flex-1 flex-col p-5">
          <p className="text-[0.68rem] font-bold uppercase text-muted-foreground">{service.category}</p>
          <h2 className="mt-2 font-serif text-xl leading-snug text-foreground">{service.name}</h2>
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
  );
}
import Link from "next/link";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function ServicesEmptyState() {
  return (
    <Card className="flex min-h-72 flex-col items-center justify-center rounded-3xl border border-gold/40 px-6 py-10 text-center">
      <span className="flex size-14 items-center justify-center rounded-full bg-secondary text-wine"><Search aria-hidden="true" className="size-6" /></span>
      <h2 className="mt-5 font-serif text-2xl text-foreground">No services match your filters</h2>
      <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">Try another search or clear your filters to see all available services.</p>
      <Button nativeButton={false} role="link" className="mt-5 rounded-full px-5" render={<Link href="/services">Clear filters</Link>} />
    </Card>
  );
}
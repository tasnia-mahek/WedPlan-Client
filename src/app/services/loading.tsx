import { Card } from "@/components/ui/card";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteNavbar } from "@/components/layout/site-navbar";

export default function ServicesLoading() {
  return (
    <>
      <SiteNavbar variant="light" />
      <main aria-label="Loading services" className="min-h-screen bg-background pb-16 pt-10 sm:pb-20 sm:pt-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <div className="mb-8 space-y-3">
          <div className="h-3 w-36 animate-pulse rounded-full bg-gold/25" />
          <div className="h-12 w-80 max-w-full animate-pulse rounded-lg bg-gold/20" />
          <div className="h-5 w-96 max-w-full animate-pulse rounded-lg bg-gold/15" />
        </div>
        <Card className="mb-8 h-20 animate-pulse rounded-3xl border border-gold/30 bg-white" />
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <Card key={index} className="animate-pulse gap-0 rounded-3xl border border-gold/30 p-0">
              <div className="aspect-[4/3] rounded-t-3xl bg-gold/15" />
              <div className="space-y-3 p-5">
                <div className="h-3 w-32 rounded bg-gold/20" />
                <div className="h-6 w-3/4 rounded bg-gold/20" />
                <div className="h-4 w-1/2 rounded bg-gold/15" />
                <div className="mt-5 h-10 rounded-full bg-gold/15" />
              </div>
            </Card>
          ))}
        </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
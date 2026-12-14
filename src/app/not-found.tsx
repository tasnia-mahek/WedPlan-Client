import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteNavbar } from "@/components/layout/site-navbar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function NotFound() {
  return (
    <>
      <SiteNavbar variant="light" />
      <main className="flex min-h-[65svh] items-center justify-center bg-background px-4 py-16">
        <Card className="w-full max-w-lg rounded-3xl border border-gold/40 p-8 text-center shadow-sm">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-gold-dark">404 · Page not found</p>
          <h1 className="mt-3 font-serif text-3xl text-wine">This page isn’t here</h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">The page may have moved or the link may be incorrect.</p>
          <Button nativeButton={false} render={<Link href="/services" />} className="mt-6 rounded-full bg-primary px-5 text-white hover:bg-wine">
            <ArrowLeft aria-hidden="true" /> Browse services
          </Button>
        </Card>
      </main>
      <SiteFooter />
    </>
  );
}

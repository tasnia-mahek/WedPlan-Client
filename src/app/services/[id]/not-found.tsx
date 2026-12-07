import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteNavbar } from "@/components/layout/site-navbar";

export default function ServiceNotFound() {
  return (
    <>
      <SiteNavbar variant="light" />
      <main className="flex min-h-[75svh] items-center justify-center bg-background px-4 py-16">
        <Card className="flex w-full max-w-lg flex-col items-center rounded-3xl border border-gold/40 p-8 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-secondary text-wine"><AlertCircle aria-hidden="true" className="size-6" /></span>
          <h1 className="mt-5 font-serif text-2xl text-foreground">Service not found</h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">This service may have been removed or the link is incorrect.</p>
          <Button nativeButton={false} role="link" className="mt-5 rounded-full px-5" render={<Link href="/services">Browse services</Link>} />
        </Card>
      </main>
      <SiteFooter />
    </>
  );
}
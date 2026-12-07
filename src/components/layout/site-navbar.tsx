import Link from "next/link";
import { Button } from "@/components/ui/button";

export function SiteNavbar({ variant = "hero" }: { variant?: "hero" | "light" }) {
  const isLight = variant === "light";

  return (
    <header className={isLight ? "relative z-30 border-b border-gold/25 bg-background" : "absolute inset-x-0 top-0 z-30"}>
      <nav aria-label="Main navigation" className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-10">
        <Link href="/" className={`font-serif text-2xl font-bold ${isLight ? "text-wine" : "text-white"}`}>WedPlan</Link>
        <div className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 rounded-full bg-white/95 p-1 shadow-sm md:flex">
          <Link href="/" className="rounded-full bg-secondary px-5 py-2 text-sm font-medium text-wine">Home</Link>
          <Link href="/services" className="rounded-full px-5 py-2 text-sm font-medium text-foreground transition-colors hover:bg-secondary">Browse Services</Link>
        </div>
        <div className="flex items-center gap-2">
          <Button nativeButton={false} role="link" size="sm" variant="outline" className={`h-10 rounded-full px-4 ${isLight ? "border-gold/70 bg-transparent text-wine hover:bg-secondary hover:text-wine" : "border-white/70 bg-transparent text-white hover:bg-white/10 hover:text-white"}`} render={<Link href="/sign-in">Sign In</Link>} />
          <Button nativeButton={false} role="link" size="sm" className="h-10 rounded-full bg-white px-4 text-wine hover:bg-secondary" render={<Link href="/sign-up">Sign Up</Link>} />
        </div>
      </nav>
    </header>
  );
}
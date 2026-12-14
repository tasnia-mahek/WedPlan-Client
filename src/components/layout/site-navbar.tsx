"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ChevronDown, CircleDot, LogOut, UserRound } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { signOut, useSession } from "@/lib/auth-client";
import {
  dashboardForRole,
  dashboardRoleLabels,
  type DashboardRole,
} from "@/lib/dashboard-navigation";

export function SiteNavbar({ variant = "hero" }: { variant?: "hero" | "light" }) {
  const isLight = variant === "light";
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const user = session?.user;
  const role = isDashboardRole(user?.role) ? user.role : null;
  const dashboardHref = role ? dashboardForRole(role) : "/dashboard";
  const profileHref = role ? `/dashboard/${role}/profile` : dashboardHref;

  async function handleLogout() {
    setIsSigningOut(true);
    try {
      const result = await signOut();
      if (result.error) throw new Error(result.error.message || "Could not log out.");
      toast.success("Signed out");
      router.replace("/");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not log out.");
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <header className={isLight ? "relative z-30 border-b border-gold/25 bg-background" : "absolute inset-x-0 top-0 z-30"}>
      <nav aria-label="Main navigation" className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-10">
        <Link href="/" className={`inline-flex items-center gap-2 font-serif text-2xl font-bold ${isLight ? "text-wine" : "text-white"}`}>
          <CircleDot aria-hidden="true" className="size-5 text-gold" />
          WedPlan
        </Link>

        <div className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 rounded-full bg-white/95 p-1 shadow-sm md:flex">
          <Link href="/" className="rounded-full bg-secondary px-5 py-2 text-sm font-medium text-wine">Home</Link>
          <Link href="/services" className="rounded-full px-5 py-2 text-sm font-medium text-foreground transition-colors hover:bg-secondary">Browse Services</Link>
        </div>

        <div className="flex items-center gap-2">
          {isPending ? (
            <span aria-label="Loading account" className="size-10 animate-pulse rounded-full bg-white/70" />
          ) : user && role ? (
            <details className="group relative">
              <summary
                aria-label="Open profile menu"
                className={`flex cursor-pointer list-none items-center gap-2 rounded-full border px-2 py-1.5 transition hover:bg-white/10 [&::-webkit-details-marker]:hidden ${
                  isLight ? "border-gold/45 bg-white text-wine hover:bg-secondary" : "border-white/45 bg-white/10 text-white"
                }`}
              >
                <ProfileAvatar name={user.name} image={user.image} />
                <span className="hidden max-w-32 truncate text-sm font-semibold sm:inline">{user.name}</span>
                <ChevronDown aria-hidden="true" className="size-4" />
              </summary>
              <div className="absolute right-0 top-[calc(100%+0.65rem)] z-50 w-64 rounded-2xl border border-gold/30 bg-white p-2 text-foreground shadow-xl">
                <div className="flex items-center gap-3 border-b border-gold/20 px-3 py-3">
                  <ProfileAvatar name={user.name} image={user.image} />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{user.name}</p>
                    <Badge variant="outline" className="mt-1 border-gold/50 text-[0.65rem] text-gold-dark">
                      {dashboardRoleLabels[role]}
                    </Badge>
                  </div>
                </div>
                <Link href={dashboardHref} className="mt-1 flex min-h-10 items-center rounded-xl px-3 text-sm hover:bg-secondary">
                  Dashboard
                </Link>
                <Link href={profileHref} className="flex min-h-10 items-center gap-2 rounded-xl px-3 text-sm hover:bg-secondary">
                  <UserRound aria-hidden="true" className="size-4" />
                  Profile Settings
                </Link>
                <Button
                  type="button"
                  variant="ghost"
                  disabled={isSigningOut}
                  onClick={handleLogout}
                  className="mt-1 h-10 w-full justify-start rounded-xl px-3 text-sm text-wine hover:bg-blush"
                >
                  <LogOut aria-hidden="true" />
                  {isSigningOut ? "Signing out..." : "Logout"}
                </Button>
              </div>
            </details>
          ) : (
            <>
              <Button
                nativeButton={false}
                role="link"
                size="sm"
                variant="outline"
                className={`h-10 rounded-full px-4 ${isLight ? "border-gold/70 bg-transparent text-wine hover:bg-secondary hover:text-wine" : "border-white/70 bg-transparent text-white hover:bg-white/10 hover:text-white"}`}
                render={<Link href="/sign-in">Sign In</Link>}
              />
              <Button
                nativeButton={false}
                role="link"
                size="sm"
                className="h-10 rounded-full bg-white px-4 text-wine hover:bg-secondary"
                render={<Link href="/sign-up">Sign Up</Link>}
              />
            </>
          )}
        </div>
      </nav>
      <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 px-4 pb-3 md:hidden">
        <Link href="/" className={`rounded-full px-4 py-2 text-sm font-medium ${isLight ? "text-wine hover:bg-secondary" : "text-white hover:bg-white/10"}`}>Home</Link>
        <Link href="/services" className={`rounded-full px-4 py-2 text-sm font-medium ${isLight ? "text-wine hover:bg-secondary" : "text-white hover:bg-white/10"}`}>Browse Services</Link>
      </div>
    </header>
  );
}

function isDashboardRole(role: unknown): role is DashboardRole {
  return role === "admin" || role === "vendor" || role === "customer";
}

function ProfileAvatar({ name, image }: { name: string; image?: string | null }) {
  const initials = name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();

  return (
    <span className="relative flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary font-semibold text-wine">
      {image ? (
        <Image src={image} alt="" fill sizes="36px" unoptimized className="object-cover" />
      ) : (
        initials || "W"
      )}
    </span>
  );
}

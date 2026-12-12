"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { CircleDot, LogOut, Menu, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { signOut } from "@/lib/auth-client";
import {
  dashboardForRole,
  dashboardNavigation,
  dashboardRoleLabels,
} from "@/lib/dashboard-navigation";

type DashboardUser = {
  name: string;
  image?: string | null;
  role: "admin" | "vendor" | "customer";
};

function SidebarContent({
  user,
  pathname,
  overviewPath,
  overviewActive,
  closeSidebar,
  onLogout,
  mobile = false,
}: {
  user: DashboardUser;
  pathname: string;
  overviewPath: string;
  overviewActive: boolean;
  closeSidebar: () => void;
  onLogout: () => void;
  mobile?: boolean;
}) {
  const navItems = dashboardNavigation(user.role);

  return (
    <>
      <div className="flex items-center justify-between border-b border-gold/20 px-5 py-5">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-serif text-2xl font-bold text-wine"
          onClick={closeSidebar}
        >
          <CircleDot aria-hidden="true" className="size-5 text-gold-dark" />
          WedPlan
        </Link>
        {mobile && (
          <Button
            type="button"
            size="icon"
            variant="ghost"
            aria-label="Close dashboard menu"
            onClick={closeSidebar}
          >
            <X aria-hidden="true" />
          </Button>
        )}
      </div>

      <nav aria-label="Dashboard navigation" className="flex-1 space-y-1 px-3 py-5">
        {navItems.map(({ href, label, icon: Icon }) => {
          const isActive = href === overviewPath
            ? overviewActive
            : pathname === href;

          return (
            <Link
              key={href}
              href={href}
              aria-current={isActive ? "page" : undefined}
              onClick={closeSidebar}
              className={`flex min-h-11 items-center gap-3 rounded-xl px-4 text-sm font-semibold transition-colors ${
                isActive
                  ? "bg-primary text-white shadow-sm"
                  : "text-muted-foreground hover:bg-secondary hover:text-wine"
              }`}
            >
              <Icon aria-hidden="true" className="size-4" />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-gold/20 p-4">
        <div className="rounded-2xl border border-gold/25 bg-blush p-3">
          <p className="px-1 text-[0.65rem] font-semibold uppercase tracking-wide text-muted-foreground">
            Signed in as
          </p>
          <div className="mt-2 flex min-w-0 items-center gap-3">
            <UserAvatar name={user.name} image={user.image} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-foreground">{user.name}</p>
              <Badge variant="outline" className="mt-1 border-gold/50 bg-white text-[0.65rem] text-gold-dark">
                {dashboardRoleLabels[user.role]}
              </Badge>
            </div>
          </div>
          <Button
            type="button"
            variant="ghost"
            onClick={onLogout}
            className="mt-2 h-8 w-full justify-start rounded-lg px-1.5 text-sm text-wine hover:bg-white"
          >
            <LogOut aria-hidden="true" />
            Log out
          </Button>
        </div>
      </div>
    </>
  );
}

export function DashboardShell({
  user,
  children,
}: {
  user: DashboardUser;
  children: ReactNode;
}) {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const overviewPath = dashboardForRole(user.role);
  const overviewActive = pathname === overviewPath || pathname === "/dashboard";

  async function handleLogout() {
    try {
      const result = await signOut();
      if (result.error) throw new Error(result.error.message || "Could not log out.");
      setIsMobileSidebarOpen(false);
      router.replace("/");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not log out.");
    }
  }

  return (
    <div className="min-h-svh bg-[#fbf1f0] lg:flex">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-gold/20 bg-white lg:fixed lg:inset-y-0 lg:flex">
        <SidebarContent
          user={user}
          pathname={pathname}
          overviewPath={overviewPath}
          overviewActive={overviewActive}
          closeSidebar={() => setIsMobileSidebarOpen(false)}
          onLogout={handleLogout}
        />
      </aside>

      {isMobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close dashboard menu"
            className="absolute inset-0 bg-wine/40 backdrop-blur-[2px]"
            onClick={() => setIsMobileSidebarOpen(false)}
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Dashboard navigation"
            className="absolute inset-y-0 left-0 flex w-[min(20rem,88vw)] flex-col border-r border-gold/25 bg-white shadow-2xl"
          >
            <SidebarContent
              user={user}
              pathname={pathname}
              overviewPath={overviewPath}
              overviewActive={overviewActive}
              closeSidebar={() => setIsMobileSidebarOpen(false)}
              onLogout={handleLogout}
              mobile
            />
          </aside>
        </div>
      )}

      <div className="min-w-0 flex-1 lg:ml-64">
        <header className="sticky top-0 z-30 border-b border-gold/20 bg-[#fbf1f0]/95 backdrop-blur">
          <div className="mx-auto flex min-h-20 max-w-[1440px] items-center gap-3 px-4 py-3 sm:px-6 lg:px-10">
            <Button
              type="button"
              size="icon"
              variant="outline"
              aria-label="Open dashboard menu"
              aria-expanded={isMobileSidebarOpen}
              onClick={() => setIsMobileSidebarOpen(true)}
              className="shrink-0 border-gold/45 bg-white text-wine lg:hidden"
            >
              <Menu aria-hidden="true" />
            </Button>
            <div className="min-w-0 flex-1">
              <p className="text-[0.65rem] font-bold uppercase tracking-[0.16em] text-gold-dark">
                {dashboardRoleLabels[user.role]} dashboard
              </p>
              <h1 className="truncate font-serif text-xl text-foreground sm:text-2xl">
                Welcome back, {user.name}
              </h1>
            </div>
            <Badge variant="outline" className="hidden border-gold/50 bg-white px-3 py-1 text-xs text-wine sm:inline-flex">
              {dashboardRoleLabels[user.role]} account
            </Badge>
            <div className="sm:hidden">
              <UserAvatar name={user.name} image={user.image} />
            </div>
          </div>
        </header>

        <main className="mx-auto min-h-[calc(100svh-5rem)] max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8 lg:px-10">
          {children}
        </main>
      </div>
    </div>
  );
}

function UserAvatar({ name, image }: { name: string; image?: string | null }) {
  const initials = name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();

  return (
    <span className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary font-semibold text-wine">
      {image ? (
        <Image src={image} alt="" fill sizes="40px" unoptimized className="object-cover" />
      ) : (
        initials || "W"
      )}
    </span>
  );
}

"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  CircleDot,
  Flag,
  LayoutDashboard,
  ListTodo,
  Settings,
  Waypoints,
} from "lucide-react";

import { Brand } from "@/components/brand";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { cn } from "@/lib/utils";

const navigation = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    available: true,
  },
  { label: "Goals", href: "/goals", icon: Flag, available: true },
  { label: "Skills", href: "/skills", icon: Waypoints, available: true },
  { label: "Quests", href: "/quests", icon: ListTodo, available: true },
  { label: "Reports", href: "/reports", icon: BarChart3, available: true },
  { label: "Settings", href: "/settings", icon: Settings, available: true },
] as const;

function normalizePathname(pathname: string) {
  return pathname === "/" ? pathname : pathname.replace(/\/$/, "");
}

function NavigationItem({
  item,
  compact = false,
}: {
  item: (typeof navigation)[number];
  compact?: boolean;
}) {
  const pathname = normalizePathname(usePathname());
  const isDemo = pathname === "/demo" || pathname.startsWith("/demo/");
  const targetHref =
    isDemo && item.href === "/dashboard"
      ? "/demo"
      : isDemo && item.href === "/goals"
        ? "/demo/goals"
        : isDemo && item.href === "/skills"
          ? "/demo/skills"
          : isDemo && item.href === "/quests"
            ? "/demo/quests"
            : isDemo && item.href === "/reports"
              ? "/demo/reports"
              : isDemo && item.href === "/settings"
                ? "/demo/settings"
                : item.href;
  const active =
    pathname === item.href ||
    (item.href === "/dashboard" && pathname === "/demo") ||
    (item.href === "/goals" && pathname === "/demo/goals") ||
    (item.href === "/skills" && pathname === "/demo/skills") ||
    (item.href === "/quests" && pathname === "/demo/quests") ||
    (item.href === "/reports" && pathname === "/demo/reports") ||
    (item.href === "/settings" && pathname === "/demo/settings");
  const Icon = item.icon;
  const classes = cn(
    "flex items-center gap-3 rounded-lg text-sm font-medium transition-colors",
    compact ? "flex-col gap-1 px-2 py-2 text-[0.65rem]" : "px-3 py-2.5",
    active ? "bg-accent text-accent-foreground" : "text-muted-foreground",
    item.available && !active && "hover:bg-muted hover:text-foreground",
    !item.available && "cursor-not-allowed opacity-45",
  );

  if (!item.available) {
    return (
      <span
        className={classes}
        aria-disabled="true"
        title="Coming in a later phase"
      >
        <Icon className="size-4.5" aria-hidden="true" />
        <span>{item.label}</span>
      </span>
    );
  }

  return (
    <Link
      href={targetHref}
      className={classes}
      aria-current={active ? "page" : undefined}
    >
      <Icon className="size-4.5" aria-hidden="true" />
      <span>{item.label}</span>
    </Link>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = normalizePathname(usePathname());
  const current =
    pathname === "/demo"
      ? "Demo Dashboard"
      : pathname === "/demo/skills"
        ? "Demo Skill Tree"
        : navigation.find((item) => item.href === pathname)?.label ?? "LifeRPG";

  return (
    <div className="min-h-screen bg-background">
      <a
        href="#main-content"
        className="fixed left-4 top-3 z-50 -translate-y-20 rounded-md bg-primary px-3 py-2 text-sm text-primary-foreground transition-transform focus:translate-y-0"
      >
        Skip to content
      </a>

      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r bg-card px-4 py-5 lg:flex lg:flex-col">
        <Brand className="px-2" />
        <nav className="mt-9 space-y-1" aria-label="Primary navigation">
          {navigation.slice(0, 5).map((item) => (
            <NavigationItem key={item.href} item={item} />
          ))}
        </nav>
        <div className="mt-auto border-t pt-3">
          <NavigationItem item={navigation[5]} />
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-background/88 px-4 backdrop-blur sm:px-7">
          <div className="flex items-center gap-3">
            <Brand className="lg:hidden" />
            <div className="hidden h-5 w-px bg-border sm:block lg:hidden" />
            <span className="hidden text-sm font-medium text-muted-foreground sm:block lg:text-foreground">
              {current}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-2 rounded-full border bg-card px-3 py-1.5 text-xs text-muted-foreground sm:flex">
              <CircleDot className="size-3 text-success" aria-hidden="true" />
              {pathname === "/demo" ? "Demo mode" : "Local mode"}
            </div>
            <ThemeToggle />
          </div>
        </header>

        <main
          id="main-content"
          className="mx-auto w-full max-w-7xl px-4 py-7 pb-28 sm:px-7 lg:pb-10"
        >
          {children}
        </main>
      </div>

      <nav
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t bg-card/95 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1 backdrop-blur lg:hidden"
        aria-label="Mobile navigation"
      >
        {navigation.slice(0, 5).map((item) => (
          <NavigationItem key={item.href} item={item} compact />
        ))}
      </nav>
    </div>
  );
}

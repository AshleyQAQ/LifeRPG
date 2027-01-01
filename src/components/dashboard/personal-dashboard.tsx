"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowRight, Compass } from "lucide-react";

import { DashboardOverview } from "@/components/dashboard/dashboard-overview";
import { Button } from "@/components/ui/button";
import { useJourneyState } from "@/hooks/use-journey";
import { StorageError } from "@/components/layout/storage-error";

const subscribeToHydration = () => () => undefined;

export function PersonalDashboard() {
  const { journey, isLoading, error } = useJourneyState();
  const hydrated = useSyncExternalStore(
    subscribeToHydration,
    () => true,
    () => false,
  );

  if (!hydrated || isLoading) {
    return <DashboardSkeleton />;
  }

  if (error) return <StorageError message={error} />;

  if (!journey) {
    return (
      <section className="grid min-h-[32rem] place-items-center rounded-2xl border border-dashed bg-card/50 p-8 text-center">
        <div>
          <span className="mx-auto grid size-12 place-items-center rounded-xl bg-accent text-accent-foreground">
            <Compass className="size-6" aria-hidden="true" />
          </span>
          <h1 className="mt-5 text-2xl font-semibold tracking-tight">Your journey has not started yet</h1>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
            Choose a Main Quest and LifeRPG will prepare your first skills and quests locally.
          </p>
          <Button className="mt-6" asChild>
            <Link href="/onboarding">
              Start Your Journey
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </section>
    );
  }

  return <DashboardOverview journey={journey} />;
}

function DashboardSkeleton() {
  return (
    <div className="animate-pulse" aria-label="Loading dashboard">
      <div className="h-8 w-52 rounded-lg bg-muted" />
      <div className="mt-3 h-4 w-72 rounded bg-muted" />
      <div className="mt-8 grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="h-64 rounded-2xl bg-muted" />
        <div className="h-64 rounded-2xl bg-muted" />
      </div>
    </div>
  );
}

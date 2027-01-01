"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { Swords } from "lucide-react";

import { useJourneyState } from "@/hooks/use-journey";
import { StorageError } from "@/components/layout/storage-error";

const emptySubscribe = () => () => {};
function useMounted(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

export function AppLoadingSplash({
  message = "Awakening your local realm...",
}: {
  message?: string;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background px-4 text-center select-none"
      role="status"
      aria-label="Loading LifeRPG"
    >
      <div className="relative flex items-center justify-center">
        {/* Pulsing ring aura */}
        <div className="absolute size-20 rounded-2xl bg-primary/15 animate-ping duration-1000" />
        <div className="relative grid size-16 place-items-center rounded-2xl border border-primary/30 bg-primary/10 text-primary shadow-lg">
          <Swords className="size-8 animate-pulse text-primary" aria-hidden="true" />
        </div>
      </div>

      <div className="mt-6 flex flex-col items-center gap-1.5">
        <h2 className="text-base font-bold tracking-tight text-foreground sm:text-lg">
          LifeRPG
        </h2>
        <p className="text-xs text-muted-foreground animate-pulse">{message}</p>
      </div>
    </div>
  );
}

export interface AppInitializerProps {
  children: React.ReactNode;
  mode?: "home" | "onboarding";
}

export function AppInitializer({ children, mode = "home" }: AppInitializerProps) {
  const router = useRouter();
  const { journey, isLoading, error } = useJourneyState();
  const mounted = useMounted();

  useEffect(() => {
    if (!mounted || isLoading || error) return;

    // If returning user already has a local profile:
    if (journey?.profile?.id) {
      if (mode === "home" || mode === "onboarding") {
        router.replace("/dashboard");
      }
    }
  }, [mounted, isLoading, error, journey, mode, router]);

  // While checking local database or hydrating, show splash to avoid flashing wrong states
  if (!mounted || isLoading) {
    return <AppLoadingSplash />;
  }

  if (error) return <StorageError message={error} />;

  // If user already has a profile and we are redirecting to dashboard, keep splash
  if (journey?.profile?.id && (mode === "home" || mode === "onboarding")) {
    return <AppLoadingSplash message="Loading your dashboard..." />;
  }

  return <>{children}</>;
}

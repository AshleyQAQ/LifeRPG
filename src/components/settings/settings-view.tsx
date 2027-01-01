"use client";

import Link from "next/link";
import { ArrowRight, Settings2, Sparkles } from "lucide-react";

import { DangerZoneCard } from "@/components/settings/danger-zone-card";
import { DataBackupCard } from "@/components/settings/data-backup-card";
import { DataRestoreCard } from "@/components/settings/data-restore-card";
import { AiProviderCard } from "@/components/settings/ai-provider-card";
import { PwaInstallCard } from "@/components/settings/pwa-install-card";
import { StorageStatsCard } from "@/components/settings/storage-stats-card";
import { Button } from "@/components/ui/button";
import { useGoals } from "@/hooks/use-goals";
import { useJourney } from "@/hooks/use-journey";
import { useQuests } from "@/hooks/use-quests";
import { useSkills } from "@/hooks/use-skills";
import { demoJourney } from "@/lib/demo-journey";

interface SettingsViewProps {
  isDemo?: boolean;
}

export function SettingsView({ isDemo = false }: SettingsViewProps) {
  const journey = useJourney(!isDemo);
  const { goals, refresh: refreshGoals } = useGoals(!isDemo);
  const { skills, refresh: refreshSkills } = useSkills(!isDemo);
  const { quests, xpEvents, refresh: refreshQuests } = useQuests(!isDemo);

  // Aggregate stats
  const totalGoals = isDemo ? 1 : goals.length || (journey ? 1 : 0);
  const totalSkills = isDemo ? demoJourney.skills.length : skills.length || (journey?.skills.length ?? 0);
  const totalTasks = isDemo ? demoJourney.tasks.length : quests.length || (journey?.tasks.length ?? 0);
  const totalXpEvents = isDemo ? 7 : xpEvents.length;

  async function handleRestoreSuccess() {
    await Promise.all([refreshQuests(), refreshGoals(), refreshSkills()]);
  }

  return (
    <div className="space-y-7">
      {/* Demo Banner */}
      {isDemo ? (
        <div className="flex flex-col gap-3 rounded-xl border border-primary/25 bg-accent/55 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-sm">
            <Sparkles className="size-4 text-primary" aria-hidden="true" />
            <span>
              <strong>Demo mode.</strong> You can explore storage diagnostics and download demo backup JSON files. Real data stays untouched.
            </span>
          </div>
          <Button size="sm" asChild>
            <Link href="/onboarding">
              Start your own journey
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>
      ) : null}

      {/* Header */}
      <header className="flex flex-col gap-2">
        <div className="flex items-center gap-2 text-sm font-medium text-primary">
          <Settings2 className="size-4" />
          <span>Local Vault &amp; Preferences</span>
        </div>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Settings &amp; Data Center
        </h1>
        <p className="max-w-2xl text-sm text-muted-foreground">
          LifeRPG adheres to strict local-first and zero-cloud principles. All progress is stored in your browser. Use this center to download offline backups, migrate devices, or restore your journey.
        </p>
      </header>

      {/* 1. Storage Health & Stats */}
      <StorageStatsCard
        isDemo={isDemo}
        totalGoals={totalGoals}
        totalSkills={totalSkills}
        totalTasks={totalTasks}
        totalXpEvents={totalXpEvents}
      />

      {/* 2. Desktop & Mobile PWA App Installation */}
      <PwaInstallCard />

      {/* 3. AI Game Master & BYOK Provider */}
      <AiProviderCard isDemo={isDemo} />

      {/* 3. Backup & Export */}
      <DataBackupCard isDemo={isDemo} />

      {/* 4. Restore & Import */}
      <DataRestoreCard isDemo={isDemo} onRestoreSuccess={handleRestoreSuccess} />

      {/* 5. Danger Zone (Reset) */}
      <DangerZoneCard isDemo={isDemo} />
    </div>
  );
}

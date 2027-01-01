"use client";

import { CheckCircle2, Flame, Play, Sparkles, Trophy, Zap } from "lucide-react";

import { calculateLevelFromXp } from "@/data/repositories/profile-repository";
import type { Profile, Quest } from "@/types/journey";

interface QuestStatsBannerProps {
  profile?: Profile | null;
  quests: Quest[];
}

export function QuestStatsBanner({ profile, quests }: QuestStatsBannerProps) {
  const totalXp = profile?.totalXp ?? 0;
  const level = profile?.level ?? calculateLevelFromXp(totalXp);
  const currentLevelProgress = totalXp % 100;
  const xpNeeded = 100 - currentLevelProgress;

  const totalQuests = quests.length;
  const completedQuests = quests.filter((q) => q.status === "completed").length;
  const inProgressQuests = quests.filter((q) => q.status === "in_progress").length;
  const todoQuests = quests.filter((q) => q.status === "todo").length;
  const completionRate = totalQuests > 0 ? Math.round((completedQuests / totalQuests) * 100) : 0;

  const totalQuestXpEarned = quests
    .filter((q) => q.status === "completed")
    .reduce((sum, q) => sum + (q.xpReward || 0), 0);

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {/* Level & XP Gauge */}
      <div className="relative overflow-hidden rounded-2xl border bg-card p-5 shadow-xs">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-muted-foreground">Character Level</p>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-mono text-3xl font-extrabold tracking-tight">Lv.{level}</span>
              <span className="font-mono text-xs font-semibold text-primary">
                {totalXp.toLocaleString()} XP
              </span>
            </div>
          </div>
          <span className="grid size-11 place-items-center rounded-xl bg-accent text-accent-foreground">
            <Trophy className="size-5 text-primary" aria-hidden="true" />
          </span>
        </div>

        <div className="mt-3.5">
          <div className="flex items-center justify-between text-[0.7rem] font-semibold text-muted-foreground">
            <span>Progress to Lv.{level + 1}</span>
            <span>{currentLevelProgress}%</span>
          </div>
          <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary transition-all duration-300"
              style={{ width: `${currentLevelProgress}%` }}
            />
          </div>
          <p className="mt-1 text-[0.65rem] text-muted-foreground">
            {xpNeeded} XP needed to reach Level {level + 1}
          </p>
        </div>
      </div>

      {/* Completed Quests */}
      <div className="flex flex-col justify-between rounded-2xl border bg-card p-5 shadow-xs">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-muted-foreground">Completed Missions</p>
            <p className="mt-1 font-mono text-3xl font-bold tracking-tight">
              {completedQuests} <span className="text-sm font-normal text-muted-foreground">/ {totalQuests}</span>
            </p>
          </div>
          <span className="grid size-11 place-items-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="size-5" aria-hidden="true" />
          </span>
        </div>
        <div className="mt-3 flex items-center gap-2 border-t pt-2.5 text-xs text-muted-foreground">
          <Flame className="size-3.5 text-orange-500" aria-hidden="true" />
          <span>{completionRate}% overall mission completion rate</span>
        </div>
      </div>

      {/* In-Progress Focus */}
      <div className="flex flex-col justify-between rounded-2xl border bg-card p-5 shadow-xs">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-muted-foreground">Active Focus</p>
            <p className="mt-1 font-mono text-3xl font-bold tracking-tight">
              {inProgressQuests} <span className="text-sm font-normal text-muted-foreground">in flight</span>
            </p>
          </div>
          <span className="grid size-11 place-items-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
            <Play className="size-5" aria-hidden="true" />
          </span>
        </div>
        <div className="mt-3 flex items-center justify-between border-t pt-2.5 text-xs text-muted-foreground">
          <span>{todoQuests} ready in backlog</span>
          <span className="font-mono text-[0.7rem] font-medium text-primary">Ready to execute</span>
        </div>
      </div>

      {/* XP Earned from Quests */}
      <div className="flex flex-col justify-between rounded-2xl border bg-card p-5 shadow-xs">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-muted-foreground">Quest XP Harvest</p>
            <p className="mt-1 font-mono text-3xl font-bold tracking-tight text-foreground">
              +{totalQuestXpEarned.toLocaleString()}
            </p>
          </div>
          <span className="grid size-11 place-items-center rounded-xl bg-accent text-accent-foreground">
            <Zap className="size-5 text-primary" aria-hidden="true" />
          </span>
        </div>
        <div className="mt-3 flex items-center gap-1.5 border-t pt-2.5 text-xs text-muted-foreground">
          <Sparkles className="size-3.5 text-primary" aria-hidden="true" />
          <span>Every quest fuels skill &amp; goal mastery</span>
        </div>
      </div>
    </div>
  );
}

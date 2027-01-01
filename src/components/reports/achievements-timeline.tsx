"use client";

import { Award, CheckCircle2, History, Trophy, Zap } from "lucide-react";

import type { AchievementItem } from "@/domain/reports/report-calculator";

interface AchievementsTimelineProps {
  achievements: AchievementItem[];
}

export function AchievementsTimeline({
  achievements,
}: AchievementsTimelineProps) {
  return (
    <section className="rounded-2xl border bg-card p-5 shadow-xs sm:p-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <History className="size-4 text-primary" aria-hidden="true" />
            <h2 className="text-base font-semibold">Chronicle of Milestone Achievements</h2>
          </div>
          <p className="text-xs text-muted-foreground">
            Significant breakthroughs, quests fulfilled, and level ascension marks
          </p>
        </div>
      </div>

      {achievements.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed p-8 text-center text-xs text-muted-foreground">
          No achievements recorded in this time horizon yet. Complete quests to record your victories!
        </div>
      ) : (
        <div className="mt-5 divide-y divide-border/60">
          {achievements.map((item) => {
            const isLevel = item.type === "level_up";
            const isMastery = item.type === "mastery";

            return (
              <div
                key={item.id}
                className="flex items-start gap-3.5 py-3.5 first:pt-0 last:pb-0"
              >
                <span
                  className={`grid size-9 shrink-0 place-items-center rounded-xl text-sm ${
                    isLevel
                      ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                      : isMastery
                        ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                        : "bg-accent text-accent-foreground"
                  }`}
                >
                  {isLevel ? (
                    <Trophy className="size-4.5" />
                  ) : isMastery ? (
                    <Award className="size-4.5" />
                  ) : (
                    <CheckCircle2 className="size-4.5 text-primary" />
                  )}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-foreground">
                      {item.title}
                    </p>
                    {item.xp ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2 py-0.5 font-mono text-[0.68rem] font-bold text-accent-foreground">
                        <Zap className="size-3 text-primary" />
                        +{item.xp} XP
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

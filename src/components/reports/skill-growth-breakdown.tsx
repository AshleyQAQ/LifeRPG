"use client";

import { Award, Compass, Sparkles } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import type { SkillCategoryStat } from "@/domain/reports/report-calculator";
import type { Skill } from "@/types/journey";

interface SkillGrowthBreakdownProps {
  categoryStats: SkillCategoryStat[];
  topSkills: Skill[];
}

export function SkillGrowthBreakdown({
  categoryStats,
  topSkills,
}: SkillGrowthBreakdownProps) {
  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
      {/* Category Mastery Distribution */}
      <section className="rounded-2xl border bg-card p-5 shadow-xs sm:p-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Compass className="size-4 text-primary" aria-hidden="true" />
              <h2 className="text-base font-semibold">Skill Tree Tracks &amp; Domains</h2>
            </div>
            <p className="text-xs text-muted-foreground">
              Average mastery and milestone density across your competency domains
            </p>
          </div>
          <Badge variant="outline" className="text-xs">
            {categoryStats.length} Tracks
          </Badge>
        </div>

        {categoryStats.length === 0 ? (
          <p className="mt-6 text-center text-xs text-muted-foreground">
            No skill categories recorded yet.
          </p>
        ) : (
          <div className="mt-5 space-y-4">
            {categoryStats.map((cat) => (
              <div
                key={cat.category}
                className="rounded-xl border bg-background/50 p-4 transition hover:border-primary/30"
              >
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-foreground">{cat.category}</span>
                    <span className="rounded-full bg-muted px-2 py-0.5 text-[0.65rem] font-medium text-muted-foreground">
                      {cat.count} {cat.count === 1 ? "ability" : "abilities"}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 font-mono text-xs">
                    <span className="text-muted-foreground">
                      {cat.masteredCount} Mastered
                    </span>
                    <span className="font-bold text-primary">
                      {cat.averageProgress}% Avg
                    </span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary transition-all duration-300"
                    style={{ width: `${cat.averageProgress}%` }}
                  />
                </div>

                <div className="mt-2 flex items-center justify-between text-[0.68rem] text-muted-foreground">
                  <span>Track Mastery Progress</span>
                  <span>Total Tier Points: Lv.{cat.totalLevels}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Top Skills Leaderboard */}
      <section className="rounded-2xl border bg-card p-5 shadow-xs sm:p-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Award className="size-4 text-primary" aria-hidden="true" />
              <h2 className="text-base font-semibold">Primary Pillars &amp; Masteries</h2>
            </div>
            <p className="text-xs text-muted-foreground">
              Your highest-leveled competencies driving your current build
            </p>
          </div>
          <span className="grid size-7 place-items-center rounded-lg bg-accent text-accent-foreground">
            <Sparkles className="size-3.5 text-primary" />
          </span>
        </div>

        {topSkills.length === 0 ? (
          <p className="mt-6 text-center text-xs text-muted-foreground">
            No active skills found.
          </p>
        ) : (
          <div className="mt-5 space-y-3">
            {topSkills.map((skill, index) => (
              <div
                key={skill.id}
                className="flex items-center gap-3 rounded-xl border bg-background/50 p-3"
              >
                <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-accent font-mono text-xs font-bold text-accent-foreground">
                  #{index + 1}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {skill.name}
                    </p>
                    <span className="rounded-md bg-accent px-2 py-0.5 font-mono text-xs font-bold text-accent-foreground">
                      Lv.{skill.level}
                    </span>
                  </div>

                  <div className="mt-1.5 flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${skill.progress}%` }}
                      />
                    </div>
                    <span className="font-mono text-[0.68rem] text-muted-foreground">
                      {skill.progress}%
                    </span>
                  </div>
                </div>

                {skill.status === "mastered" ? (
                  <Badge variant="default" className="bg-emerald-500/15 text-[0.65rem] text-emerald-600 dark:text-emerald-400">
                    Mastered
                  </Badge>
                ) : null}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

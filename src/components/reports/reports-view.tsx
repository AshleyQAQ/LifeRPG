"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Compass,
  Copy,
  Sparkles,
} from "lucide-react";

import { AchievementsTimeline } from "@/components/reports/achievements-timeline";
import { AiCoachDebriefCard } from "@/components/reports/ai-coach-debrief-card";
import { ReportSummaryHeader } from "@/components/reports/report-summary-header";
import { SkillGrowthBreakdown } from "@/components/reports/skill-growth-breakdown";
import { XpActivityChart } from "@/components/reports/xp-activity-chart";
import { Button } from "@/components/ui/button";
import { useJourney } from "@/hooks/use-journey";
import { useReports } from "@/hooks/use-reports";

export function ReportsView({ isDemo = false }: { isDemo?: boolean }) {
  const journey = useJourney(!isDemo);
  const { summary, period, setPeriod, isLoading } = useReports({ isDemo });
  const [copied, setCopied] = useState(false);

  function handleCopySummary() {
    const lines = [
      `⚔️ LifeRPG Growth Chronicle (${period.replace("_", " ")})`,
      `Rank: ${summary.heroTitle} · Level ${summary.currentLevel}`,
      `XP Harvested: +${summary.totalXpPeriod} XP (Total: ${summary.totalXpOverall} XP)`,
      `Focus Invested: ${summary.totalFocusHoursFormatted} (${summary.totalFocusMinutesPeriod} min)`,
      `Quests Conquered: ${summary.completedQuestsPeriod} (${summary.completionRatePeriod}% completion rate)`,
      `Consistency Score: ${summary.consistencyScore}% (${summary.activeDaysCount}/7 active days)`,
      "",
      "Top Skills:",
      ...summary.topSkills.map((s) => `- ${s.name}: Lv.${s.level} (${s.progress}%)`),
    ];

    navigator.clipboard.writeText(lines.join("\n")).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  if (!isDemo && !journey && !isLoading) {
    return (
      <section className="grid min-h-[30rem] place-items-center rounded-2xl border border-dashed bg-card/50 p-8 text-center">
        <div>
          <span className="mx-auto grid size-12 place-items-center rounded-xl bg-accent text-accent-foreground">
            <Compass className="size-6" aria-hidden="true" />
          </span>
          <h1 className="mt-5 text-2xl font-semibold tracking-tight">
            Your journey has not started yet
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Complete the onboarding first to begin recording XP, quests, and generating reports.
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

  return (
    <div className="space-y-8">
      {/* Demo Banner */}
      {isDemo ? (
        <div className="flex flex-col gap-3 rounded-xl border border-primary/25 bg-accent/55 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-sm">
            <Sparkles className="size-4 text-primary" aria-hidden="true" />
            <span>
              <strong>Demo mode.</strong> Viewing simulated adventurer growth analytics. Real data stays untouched.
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

      {/* Main Header with Period Switcher */}
      <ReportSummaryHeader
        summary={summary}
        period={period}
        onPeriodChange={setPeriod}
      />

      {/* AI Coach Tactical Debrief */}
      <AiCoachDebriefCard summary={summary} isDemo={isDemo} />

      {/* Daily XP Activity Trend Chart */}
      <XpActivityChart activities={summary.dailyActivities} />

      {/* Skill Growth Breakdown & Leaderboard */}
      <SkillGrowthBreakdown
        categoryStats={summary.skillCategoryStats}
        topSkills={summary.topSkills}
      />

      {/* Chronicle of Achievements */}
      <AchievementsTimeline achievements={summary.recentAchievements} />

      {/* Actions footer */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border bg-card p-4 sm:p-5">
        <div>
          <h3 className="text-sm font-semibold">Share or Archive Chronicle</h3>
          <p className="text-xs text-muted-foreground">
            Export a clean markdown summary of your weekly achievements and metrics.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={handleCopySummary}
          className="gap-2"
        >
          {copied ? (
            <>
              <Check className="size-4 text-emerald-500" />
              <span>Copied to Clipboard!</span>
            </>
          ) : (
            <>
              <Copy className="size-4" />
              <span>Copy Weekly Summary</span>
            </>
          )}
        </Button>
      </div>
    </div>
  );
}

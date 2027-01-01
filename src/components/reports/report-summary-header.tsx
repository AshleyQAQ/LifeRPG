"use client";

import { CheckCircle2, Clock, Flame, Sparkles, Zap } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import type { ReportPeriod, ReportSummary } from "@/domain/reports/report-calculator";

interface ReportSummaryHeaderProps {
  summary: ReportSummary;
  period: ReportPeriod;
  onPeriodChange: (period: ReportPeriod) => void;
}

export function ReportSummaryHeader({
  summary,
  period,
  onPeriodChange,
}: ReportSummaryHeaderProps) {
  return (
    <div className="space-y-6">
      {/* Top Banner and Period Switcher */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <p className="text-sm font-medium text-primary">Intelligence &amp; Analytics</p>
            <Badge variant="default" className="font-mono text-[0.68rem] font-bold">
              {summary.heroTitle}
            </Badge>
          </div>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">
            Growth Chronicle &amp; Debrief
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground">
            {summary.heroSubtitle}
          </p>
        </div>

        {/* Period Selector Tabs */}
        <div className="flex rounded-xl border bg-muted/40 p-1 text-xs font-medium">
          <button
            type="button"
            onClick={() => onPeriodChange("this_week")}
            className={`rounded-lg px-3 py-1.5 transition ${
              period === "this_week"
                ? "bg-background font-semibold text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            This Week
          </button>
          <button
            type="button"
            onClick={() => onPeriodChange("last_7_days")}
            className={`rounded-lg px-3 py-1.5 transition ${
              period === "last_7_days"
                ? "bg-background font-semibold text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Last 7 Days
          </button>
          <button
            type="button"
            onClick={() => onPeriodChange("all_time")}
            className={`rounded-lg px-3 py-1.5 transition ${
              period === "all_time"
                ? "bg-background font-semibold text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            All Time
          </button>
        </div>
      </div>

      {/* 4 Key Performance Metric Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Card 1: XP Harvested */}
        <div className="relative overflow-hidden rounded-2xl border bg-card p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                {period === "all_time" ? "Lifetime XP" : "XP Harvested"}
              </p>
              <p className="mt-1 font-mono text-3xl font-bold tracking-tight text-foreground">
                +{summary.totalXpPeriod.toLocaleString()}
              </p>
            </div>
            <span className="grid size-11 place-items-center rounded-xl bg-accent text-accent-foreground">
              <Zap className="size-5 text-primary" aria-hidden="true" />
            </span>
          </div>
          <div className="mt-3 flex items-center justify-between border-t pt-2.5 text-xs text-muted-foreground">
            <span>Overall Total:</span>
            <span className="font-mono font-semibold text-foreground">
              {summary.totalXpOverall.toLocaleString()} XP
            </span>
          </div>
        </div>

        {/* Card 2: Deep Work Focus Hours */}
        <div className="flex flex-col justify-between rounded-2xl border bg-card p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Focus Time Invested</p>
              <p className="mt-1 font-mono text-3xl font-bold tracking-tight text-foreground">
                {summary.totalFocusHoursFormatted}
              </p>
            </div>
            <span className="grid size-11 place-items-center rounded-xl bg-accent text-accent-foreground">
              <Clock className="size-5 text-primary" aria-hidden="true" />
            </span>
          </div>
          <div className="mt-3 flex items-center gap-1.5 border-t pt-2.5 text-xs text-muted-foreground">
            <Sparkles className="size-3.5 text-primary" />
            <span>{summary.totalFocusMinutesPeriod} total focus minutes</span>
          </div>
        </div>

        {/* Card 3: Quests Conquered */}
        <div className="flex flex-col justify-between rounded-2xl border bg-card p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Quests Conquered</p>
              <p className="mt-1 font-mono text-3xl font-bold tracking-tight text-foreground">
                {summary.completedQuestsPeriod}{" "}
                <span className="text-sm font-normal text-muted-foreground">
                  completed
                </span>
              </p>
            </div>
            <span className="grid size-11 place-items-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="size-5" aria-hidden="true" />
            </span>
          </div>
          <div className="mt-3 flex items-center justify-between border-t pt-2.5 text-xs text-muted-foreground">
            <span>Completion Rate</span>
            <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">
              {summary.completionRatePeriod}%
            </span>
          </div>
        </div>

        {/* Card 4: Consistency & Active Days */}
        <div className="flex flex-col justify-between rounded-2xl border bg-card p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Consistency Score</p>
              <p className="mt-1 font-mono text-3xl font-bold tracking-tight text-foreground">
                {summary.consistencyScore}%
              </p>
            </div>
            <span className="grid size-11 place-items-center rounded-xl bg-orange-500/10 text-orange-600 dark:text-orange-400">
              <Flame className="size-5" aria-hidden="true" />
            </span>
          </div>
          <div className="mt-3 flex items-center justify-between border-t pt-2.5 text-xs text-muted-foreground">
            <span>Active Momentum:</span>
            <span className="font-mono font-semibold text-foreground">
              {summary.activeDaysCount} / 7 days active
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

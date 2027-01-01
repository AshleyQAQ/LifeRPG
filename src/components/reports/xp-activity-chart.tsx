"use client";

import { useMemo, useState } from "react";
import { BarChart3, Calendar, Clock, Sparkles, Zap } from "lucide-react";

import type { DayActivity } from "@/domain/reports/report-calculator";

interface XpActivityChartProps {
  activities: DayActivity[];
  targetDailyXp?: number;
}

export function XpActivityChart({
  activities,
  targetDailyXp = 40,
}: XpActivityChartProps) {
  const [hoveredDay, setHoveredDay] = useState<DayActivity | null>(null);

  const maxXp = useMemo(() => {
    const highest = Math.max(...activities.map((a) => a.xp), targetDailyXp);
    return Math.max(50, Math.ceil(highest / 20) * 20);
  }, [activities, targetDailyXp]);

  const chartHeight = 180;
  const barWidth = 36;
  const chartWidth = 640;
  const stepX = chartWidth / (activities.length || 7);

  // Target line Y coordinate
  const targetY = chartHeight - (targetDailyXp / maxXp) * (chartHeight - 40);

  return (
    <div className="rounded-2xl border bg-card p-5 shadow-xs sm:p-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <BarChart3 className="size-4 text-primary" aria-hidden="true" />
            <h2 className="text-base font-semibold">Daily XP Harvest Trend</h2>
          </div>
          <p className="text-xs text-muted-foreground">
            Experience points gathered across the past 7 daily battle cycles
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-sm bg-primary" />
            <span className="text-muted-foreground">Earned XP</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-0.5 w-3 border-b-2 border-dashed border-muted-foreground/60" />
            <span className="text-muted-foreground">Target ({targetDailyXp} XP)</span>
          </div>
        </div>
      </div>

      {/* SVG Chart Graphic */}
      <div className="mt-6 w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${chartWidth} ${chartHeight + 45}`}
          className="w-full min-w-[500px] overflow-visible font-sans select-none"
          role="img"
          aria-label="7-Day XP Trend Chart"
        >
          {/* Horizontal grid lines */}
          {[0, 0.5, 1].map((ratio) => {
            const y = chartHeight - ratio * (chartHeight - 40);
            const val = Math.round(ratio * maxXp);
            return (
              <g key={ratio}>
                <line
                  x1={0}
                  y1={y}
                  x2={chartWidth}
                  y2={y}
                  stroke="currentColor"
                  className="text-border/60"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />
                <text
                  x={chartWidth - 5}
                  y={y - 4}
                  textAnchor="end"
                  className="fill-muted-foreground font-mono text-[10px]"
                >
                  {val} XP
                </text>
              </g>
            );
          })}

          {/* Target baseline line */}
          <line
            x1={0}
            y1={targetY}
            x2={chartWidth}
            y2={targetY}
            stroke="currentColor"
            className="text-primary/40"
            strokeWidth="1.5"
            strokeDasharray="6 4"
          />

          {/* Day Bars */}
          {activities.map((act, index) => {
            const x = index * stepX + (stepX - barWidth) / 2;
            const barHeight =
              act.xp > 0 ? Math.max(8, (act.xp / maxXp) * (chartHeight - 40)) : 4;
            const y = chartHeight - barHeight;
            const isHovered = hoveredDay?.dateString === act.dateString;
            const meetsTarget = act.xp >= targetDailyXp;

            return (
              <g
                key={act.dateString}
                className="cursor-pointer transition-all duration-200"
                onMouseEnter={() => setHoveredDay(act)}
                onMouseLeave={() => setHoveredDay(null)}
                tabIndex={0}
                role="button"
                aria-label={`${act.dayName}: ${act.xp} XP`}
              >
                {/* Background column highlight on hover */}
                <rect
                  x={index * stepX}
                  y={0}
                  width={stepX}
                  height={chartHeight}
                  className={`fill-primary/5 transition-opacity ${
                    isHovered ? "opacity-100" : "opacity-0"
                  }`}
                  rx={6}
                />

                {/* The Bar */}
                <rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={barHeight}
                  rx={6}
                  className={`transition-all duration-200 ${
                    act.xp === 0
                      ? "fill-muted/50"
                      : meetsTarget
                        ? isHovered
                          ? "fill-primary brightness-110"
                          : "fill-primary"
                        : isHovered
                          ? "fill-primary/70"
                          : "fill-primary/50"
                  }`}
                />

                {/* XP value above bar */}
                {act.xp > 0 ? (
                  <text
                    x={x + barWidth / 2}
                    y={y - 6}
                    textAnchor="middle"
                    className={`font-mono text-[11px] font-bold transition-all ${
                      isHovered ? "fill-primary text-[12px]" : "fill-muted-foreground"
                    }`}
                  >
                    +{act.xp}
                  </text>
                ) : null}

                {/* Day label on X axis */}
                <text
                  x={x + barWidth / 2}
                  y={chartHeight + 20}
                  textAnchor="middle"
                  className={`text-[12px] font-medium transition-colors ${
                    isHovered
                      ? "fill-primary font-bold"
                      : "fill-muted-foreground"
                  }`}
                >
                  {act.dayName}
                </text>

                {/* Date sub-label */}
                <text
                  x={x + barWidth / 2}
                  y={chartHeight + 35}
                  textAnchor="middle"
                  className="fill-muted-foreground/70 font-mono text-[9px]"
                >
                  {act.dateString.slice(5)}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Active Day Inspection Pill */}
      {hoveredDay ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-muted/40 px-4 py-2.5 text-xs animate-in fade-in-0 duration-150">
          <div className="flex items-center gap-2">
            <Calendar className="size-3.5 text-primary" />
            <span className="font-semibold text-foreground">
              {hoveredDay.dayName} ({hoveredDay.dateString})
            </span>
          </div>

          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1 font-mono font-bold text-primary">
              <Zap className="size-3" />+{hoveredDay.xp} XP
            </span>
            <span className="flex items-center gap-1 text-muted-foreground">
              <Sparkles className="size-3 text-emerald-500" />
              {hoveredDay.completedQuests} Quests
            </span>
            <span className="flex items-center gap-1 text-muted-foreground">
              <Clock className="size-3" />
              {hoveredDay.focusMinutes}m focus
            </span>
          </div>
        </div>
      ) : (
        <p className="mt-3 text-center text-[0.7rem] text-muted-foreground">
          Hover or tap any day bar to inspect quest and focus time breakdown.
        </p>
      )}
    </div>
  );
}

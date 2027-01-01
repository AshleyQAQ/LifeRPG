"use client";

import { useEffect, useState } from "react";
import {
  Bot,
  CheckCircle2,
  Lightbulb,
  RefreshCw,
  Sparkles,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { ReportSummary } from "@/domain/reports/report-calculator";
import { useAi } from "@/hooks/use-ai";
import type { CoachDebriefResult } from "@/types/ai";

interface AiCoachDebriefCardProps {
  summary: ReportSummary;
  isDemo?: boolean;
}

export function AiCoachDebriefCard({ summary, isDemo = false }: AiCoachDebriefCardProps) {
  const { config, generateCoachDebrief } = useAi(!isDemo);
  const [isGenerating, setIsGenerating] = useState(false);
  const [debrief, setDebrief] = useState<CoachDebriefResult | null>(null);

  // Auto-generate on initial render or when period changes without synchronous setState in effect
  useEffect(() => {
    let active = true;
    async function loadDebrief() {
      try {
        const result = await generateCoachDebrief({
          period: summary.period.replace("_", " "),
          totalXp: summary.totalXpPeriod,
          completedQuests: summary.completedQuestsPeriod,
          focusHours: summary.totalFocusHoursFormatted,
          topSkills: summary.topSkills,
        });
        if (active) {
          setDebrief(result);
        }
      } catch {
        // Ignore fallback
      }
    }

    void loadDebrief();
    return () => {
      active = false;
    };
  }, [
    summary.period,
    summary.totalXpPeriod,
    summary.completedQuestsPeriod,
    summary.totalFocusHoursFormatted,
    summary.topSkills,
    generateCoachDebrief,
  ]);

  async function handleGenerateDebrief() {
    setIsGenerating(true);
    try {
      const result = await generateCoachDebrief({
        period: summary.period.replace("_", " "),
        totalXp: summary.totalXpPeriod,
        completedQuests: summary.completedQuestsPeriod,
        focusHours: summary.totalFocusHoursFormatted,
        topSkills: summary.topSkills,
      });
      setDebrief(result);
    } finally {
      setIsGenerating(false);
    }
  }

  const showLoading = isGenerating || !debrief;

  return (
    <section className="rounded-2xl border bg-card p-5 shadow-xs sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Bot className="size-4 text-primary" aria-hidden="true" />
            <h2 className="text-base font-semibold">AI Coach Debrief &amp; Strategy</h2>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Personalized tactical review from your Game Master to optimize XP velocity and build balance.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge
            variant={config.providerId === "mock" ? "secondary" : "default"}
            className="text-[0.68rem] capitalize"
          >
            {config.providerId === "mock"
              ? "Offline Simulator"
              : `${config.providerId} (${config.model})`}
          </Badge>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleGenerateDebrief}
            disabled={isGenerating}
            className="h-7 gap-1.5 px-2.5 text-xs"
          >
            <RefreshCw className={`size-3 ${isGenerating ? "animate-spin" : ""}`} />
            <span>Debrief</span>
          </Button>
        </div>
      </div>

      {showLoading ? (
        <div className="my-8 flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <RefreshCw className="size-4 animate-spin text-primary" />
          <span>Consulting Game Master for tactical debrief...</span>
        </div>
      ) : debrief ? (
        <div className="mt-4 space-y-4">
          <div className="rounded-xl border border-primary/25 bg-primary/5 p-4">
            <div className="flex items-center gap-2">
              <Sparkles className="size-4 text-primary" />
              <h3 className="text-sm font-semibold text-foreground">
                {debrief.title}
              </h3>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
              {debrief.message}
            </p>
          </div>

          <div>
            <h4 className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              <Lightbulb className="size-3.5 text-primary" />
              Tactical Recommendations
            </h4>
            <div className="mt-2.5 grid gap-2.5 sm:grid-cols-3">
              {debrief.actionableAdvice.map((advice, index) => (
                <div
                  key={index}
                  className="rounded-xl border bg-background/50 p-3.5 text-xs leading-relaxed text-muted-foreground transition hover:border-primary/30"
                >
                  <div className="mb-1.5 flex items-center gap-1.5 font-semibold text-foreground">
                    <CheckCircle2 className="size-3.5 text-primary" />
                    <span>Focus #{index + 1}</span>
                  </div>
                  <p>{advice}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}

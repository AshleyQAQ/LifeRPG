"use client";

import { useMemo, useState } from "react";

import {
  computeReportSummary,
  type ReportPeriod,
  type ReportSummary,
} from "@/domain/reports/report-calculator";
import { useGoals } from "@/hooks/use-goals";
import { useJourney } from "@/hooks/use-journey";
import { useQuests } from "@/hooks/use-quests";
import { useSkills } from "@/hooks/use-skills";
import { demoJourney } from "@/lib/demo-journey";
import type { Quest, XpEvent } from "@/types/journey";

export function getDemoXpEvents(): XpEvent[] {
  const now = new Date();
  const events: XpEvent[] = [];
  const amounts = [40, 60, 35, 50, 80, 110, 45];
  const descriptions = [
    "Completed SQL Joins Exercise",
    "Analyzed Housing Prices with Pandas",
    "Trained Decision Tree Classifier",
    "Fine-tuned Random Forest Hyperparameters",
    "Solved LeetCode Data Structures Quests",
    "Deployed Demo ML Dashboard",
    "Calculated Weekly Growth Analytics",
  ];

  for (let i = 0; i < 7; i++) {
    const d = new Date(now);
    d.setDate(now.getDate() - (6 - i));
    events.push({
      id: `demo-xp-${i}`,
      profileId: demoJourney.profile.id,
      amount: amounts[i],
      source: "quest",
      sourceId: `demo-quest-${i}`,
      description: descriptions[i],
      createdAt: d.toISOString(),
    });
  }
  return events;
}

export function getDemoTasksWithCompletions(): Quest[] {
  const now = new Date();
  const demoTasks = demoJourney.tasks.map((t, idx) => {
    const completedDate = new Date(now);
    completedDate.setDate(now.getDate() - (idx + 1));
    return {
      ...t,
      status: "completed" as const,
      completedAt: completedDate.toISOString(),
    };
  });

  return [
    ...demoTasks,
    {
      id: "demo-task-extra-1",
      title: "Exploratory Data Analysis on Titanic Dataset",
      description: "Visualized feature distributions and correlated missing signals.",
      estimatedMinutes: 45,
      xpReward: 45,
      status: "completed" as const,
      completedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    },
    {
      id: "demo-task-extra-2",
      title: "Cross-validation and F1-Score Assessment",
      description: "Implemented stratified 5-fold evaluation metrics.",
      estimatedMinutes: 50,
      xpReward: 50,
      status: "completed" as const,
      completedAt: new Date(Date.now() - 86400000 * 4).toISOString(),
    },
    {
      id: "demo-task-in-progress",
      title: "Draft Technical Internship Portfolio Narrative",
      description: "Summarize findings and document deployment architecture.",
      estimatedMinutes: 60,
      xpReward: 70,
      status: "in_progress" as const,
    },
  ];
}

export interface UseReportsOptions {
  isDemo?: boolean;
  initialPeriod?: ReportPeriod;
}

export interface UseReportsReturn {
  summary: ReportSummary;
  period: ReportPeriod;
  setPeriod: (period: ReportPeriod) => void;
  isLoading: boolean;
  isDemo: boolean;
}

export function useReports({
  isDemo = false,
  initialPeriod = "this_week",
}: UseReportsOptions = {}): UseReportsReturn {
  const [period, setPeriod] = useState<ReportPeriod>(initialPeriod);
  const journey = useJourney(!isDemo);
  const { quests, xpEvents, isLoading: questsLoading } = useQuests(!isDemo);
  const { skills, isLoading: skillsLoading } = useSkills(!isDemo);
  const { goals, isLoading: goalsLoading } = useGoals(!isDemo);

  const demoXpEvents = useMemo(() => getDemoXpEvents(), []);
  const demoTasks = useMemo(() => getDemoTasksWithCompletions(), []);

  const summary = useMemo(() => {
    if (isDemo) {
      return computeReportSummary({
        profile: demoJourney.profile,
        goals: [demoJourney.mainGoal],
        skills: demoJourney.skills,
        tasks: demoTasks,
        xpEvents: demoXpEvents,
        period,
      });
    }

    return computeReportSummary({
      profile: journey?.profile ?? null,
      goals: goals.length > 0 ? goals : journey ? [journey.mainGoal] : [],
      skills: skills.length > 0 ? skills : journey?.skills ?? [],
      tasks: quests.length > 0 ? quests : journey?.tasks ?? [],
      xpEvents,
      period,
    });
  }, [
    isDemo,
    journey,
    goals,
    skills,
    quests,
    xpEvents,
    period,
    demoXpEvents,
    demoTasks,
  ]);

  const isLoading = !isDemo && (questsLoading || skillsLoading || goalsLoading);

  return {
    summary,
    period,
    setPeriod,
    isLoading,
    isDemo,
  };
}

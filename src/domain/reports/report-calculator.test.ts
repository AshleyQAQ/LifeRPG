import { describe, expect, it } from "vitest";

import { computeReportSummary } from "./report-calculator";
import type { Profile, Quest, Skill, XpEvent } from "@/types/journey";

describe("report-calculator", () => {
  const refDate = new Date("2026-10-01T12:00:00.000Z"); // Thursday

  it("handles empty input gracefully with safe zero fallbacks", () => {
    const summary = computeReportSummary({
      profile: null,
      goals: [],
      skills: [],
      tasks: [],
      xpEvents: [],
      period: "this_week",
      referenceDate: refDate,
    });

    expect(summary.totalXpPeriod).toBe(0);
    expect(summary.totalXpOverall).toBe(0);
    expect(summary.currentLevel).toBe(1);
    expect(summary.completedQuestsPeriod).toBe(0);
    expect(summary.completedQuestsTotal).toBe(0);
    expect(summary.dailyActivities).toHaveLength(7);
    expect(summary.consistencyScore).toBe(0);
    expect(summary.heroTitle).toBe("Novice Adventurer");
  });

  it("computes weekly XP, focus time, and daily distribution correctly", () => {
    const profile: Profile = {
      id: "prof-1",
      nickname: "Alex",
      currentRole: "undergraduate",
      field: "Data Science",
      weeklyTime: "10-15",
      level: 12,
      totalXp: 1240,
      createdAt: "2026-09-01T00:00:00.000Z",
    };

    const xpEvents: XpEvent[] = [
      {
        id: "xp-1",
        profileId: "prof-1",
        amount: 30,
        source: "quest",
        description: "SQL Join",
        createdAt: "2026-09-29T10:00:00.000Z", // Tuesday this week
      },
      {
        id: "xp-2",
        profileId: "prof-1",
        amount: 40,
        source: "quest",
        description: "XGBoost",
        createdAt: "2026-10-01T09:00:00.000Z", // Today (Thursday)
      },
      {
        id: "xp-old",
        profileId: "prof-1",
        amount: 50,
        source: "quest",
        description: "Old task",
        createdAt: "2026-08-01T10:00:00.000Z", // Outside period
      },
    ];

    const tasks: Quest[] = [
      {
        id: "t-1",
        title: "Learn SQL JOIN",
        description: "Inner & outer joins",
        estimatedMinutes: 30,
        xpReward: 30,
        status: "completed",
        completedAt: "2026-09-29T10:00:00.000Z",
      },
      {
        id: "t-2",
        title: "Train XGBoost",
        description: "Model tuning",
        estimatedMinutes: 45,
        xpReward: 40,
        status: "completed",
        completedAt: "2026-10-01T09:00:00.000Z",
      },
      {
        id: "t-3",
        title: "Future Quest",
        description: "Pending",
        estimatedMinutes: 60,
        xpReward: 50,
        status: "todo",
      },
    ];

    const skills: Skill[] = [
      {
        id: "s-1",
        name: "Python",
        description: "Code",
        level: 8,
        progress: 80,
        status: "learning",
        category: "Core",
      },
      {
        id: "s-2",
        name: "Statistics",
        description: "Math",
        level: 10,
        progress: 100,
        status: "mastered",
        category: "Math",
      },
    ];

    const summary = computeReportSummary({
      profile,
      goals: [],
      skills,
      tasks,
      xpEvents,
      period: "this_week",
      referenceDate: refDate,
    });

    expect(summary.totalXpOverall).toBe(1240);
    expect(summary.totalXpPeriod).toBe(70); // 30 + 40
    expect(summary.completedQuestsPeriod).toBe(2);
    expect(summary.completedQuestsTotal).toBe(2);
    expect(summary.totalFocusMinutesPeriod).toBe(75); // 30 + 45
    expect(summary.totalFocusHoursFormatted).toBe("1h 15m");
    expect(summary.currentLevel).toBe(12);
    expect(summary.heroTitle).toBe("Master Vanguard");

    // Check category stats
    expect(summary.skillCategoryStats).toHaveLength(2);
    const mathCat = summary.skillCategoryStats.find((c) => c.category === "Math");
    expect(mathCat?.masteredCount).toBe(1);
    expect(mathCat?.averageProgress).toBe(100);

    // Check achievements
    expect(summary.recentAchievements.length).toBeGreaterThan(0);
    expect(summary.recentAchievements[0].type).toBe("quest");
  });
});

import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { AiCoachDebriefCard } from "@/components/reports/ai-coach-debrief-card";
import type { ReportSummary } from "@/domain/reports/report-calculator";

const mockGenerateCoachDebrief = vi.fn().mockResolvedValue({
  title: "Unbroken Mastery & Tactical Momentum!",
  message: "Across this week, you harvested +320 XP and conquered 7 quests.",
  actionableAdvice: [
    "Prioritize your highest-XP morning quest.",
    "Level up Python to maintain skill balance.",
    "Log your quests promptly to maintain streak multiplier.",
  ],
});

vi.mock("@/hooks/use-ai", () => {
  return {
    useAi: () => ({
      config: {
        providerId: "mock",
        apiKey: "",
        model: "offline-simulator",
        enabled: true,
      },
      generateCoachDebrief: mockGenerateCoachDebrief,
      isLoading: false,
    }),
  };
});

describe("AiCoachDebriefCard", () => {
  const dummySummary: ReportSummary = {
    period: "this_week",
    heroTitle: "Relentless Vanguard",
    heroSubtitle: "Moving mountains with daily discipline",
    totalXpPeriod: 320,
    totalXpOverall: 750,
    currentLevel: 8,
    nextLevelXpRequired: 50,
    levelProgressPct: 50,
    completedQuestsPeriod: 7,
    completedQuestsTotal: 15,
    activeQuestsCount: 3,
    totalFocusMinutesPeriod: 210,
    totalFocusHoursFormatted: "3.5h",
    completionRatePeriod: 85,
    activeDaysCount: 5,
    consistencyScore: 88,
    dailyActivities: [],
    skillCategoryStats: [],
    topSkills: [
      {
        id: "s-1",
        name: "Python",
        description: "Programming",
        level: 4,
        progress: 60,
        status: "learning",
      },
    ],
    recentAchievements: [],
  };

  it("renders card title and auto-loads tactical debrief", async () => {
    render(<AiCoachDebriefCard summary={dummySummary} />);

    expect(screen.getByText("AI Coach Debrief & Strategy")).toBeInTheDocument();
    expect(screen.getByText("Offline Simulator")).toBeInTheDocument();

    await waitFor(() => {
      expect(
        screen.getByText("Unbroken Mastery & Tactical Momentum!"),
      ).toBeInTheDocument();
      expect(
        screen.getByText(/Across this week, you harvested \+320 XP/),
      ).toBeInTheDocument();
      expect(
        screen.getByText("Prioritize your highest-XP morning quest."),
      ).toBeInTheDocument();
    });
  });

  it("allows refreshing debrief on button click", async () => {
    const user = userEvent.setup();
    render(<AiCoachDebriefCard summary={dummySummary} />);

    await waitFor(() => {
      expect(
        screen.getByText("Unbroken Mastery & Tactical Momentum!"),
      ).toBeInTheDocument();
    });

    const refreshBtn = screen.getByRole("button", { name: /Debrief/i });
    await user.click(refreshBtn);

    expect(mockGenerateCoachDebrief).toHaveBeenCalled();
  });
});

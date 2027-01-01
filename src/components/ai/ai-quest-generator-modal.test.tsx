import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { AiQuestGeneratorModal } from "@/components/ai/ai-quest-generator-modal";

const mockSuggestDailyQuests = vi.fn().mockResolvedValue({
  quests: [
    {
      title: "Solve LeetCode Tree Traversal",
      description: "Practice DFS and BFS without notes.",
      estimatedMinutes: 30,
      xpReward: 35,
      suggestedSkillName: "Data Structures",
      suggestedGoalTitle: "Master Programming",
    },
    {
      title: "Refactor Database Schema",
      description: "Add foreign keys and indexing.",
      estimatedMinutes: 45,
      xpReward: 50,
      suggestedSkillName: "SQL",
      suggestedGoalTitle: "Master Programming",
    },
  ],
  coachTip: "Focus on your lowest-tier ability to maximize build synergy!",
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
      suggestDailyQuests: mockSuggestDailyQuests,
      isLoading: false,
    }),
  };
});

describe("AiQuestGeneratorModal", () => {
  const dummyGoals = [
    {
      id: "goal-1",
      title: "Master Programming",
      description: "Learn fullstack",
      progress: 40,
      status: "active" as const,
      createdAt: new Date().toISOString(),
    },
  ];

  const dummySkills = [
    {
      id: "skill-1",
      name: "Data Structures",
      description: "Algos",
      level: 2,
      progress: 30,
      status: "learning" as const,
    },
  ];

  it("renders modal dialog and loads generated quests", async () => {
    render(
      <AiQuestGeneratorModal
        isOpen={true}
        onClose={vi.fn()}
        onAddQuests={vi.fn()}
        activeGoals={dummyGoals}
        skills={dummySkills}
        currentLevel={2}
        recentTasks={[]}
      />,
    );

    expect(screen.getByText("AI Quest Generator")).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText("Solve LeetCode Tree Traversal")).toBeInTheDocument();
      expect(screen.getByText("Refactor Database Schema")).toBeInTheDocument();
      expect(screen.getByText(/Focus on your lowest-tier ability/i)).toBeInTheDocument();
    });
  });

  it("allows selecting and submitting quests", async () => {
    const handleAdd = vi.fn();
    const handleClose = vi.fn();
    const user = userEvent.setup();

    render(
      <AiQuestGeneratorModal
        isOpen={true}
        onClose={handleClose}
        onAddQuests={handleAdd}
        activeGoals={dummyGoals}
        skills={dummySkills}
        currentLevel={2}
        recentTasks={[]}
      />,
    );

    await waitFor(() => {
      expect(screen.getByText("Solve LeetCode Tree Traversal")).toBeInTheDocument();
    });

    const submitBtn = screen.getByRole("button", {
      name: /Add 2 Quests/i,
    });
    await user.click(submitBtn);

    expect(handleAdd).toHaveBeenCalledTimes(1);
    expect(handleAdd.mock.calls[0][0]).toHaveLength(2);
    expect(handleClose).toHaveBeenCalledTimes(1);
  });
});

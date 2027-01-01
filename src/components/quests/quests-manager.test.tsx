import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { QuestsManager } from "@/components/quests/quests-manager";
import { indexedDbJourneyRepository } from "@/data/repositories/indexed-db-journey-repository";
import { reloadGoals, resetGoalsState } from "@/hooks/use-goals";
import { reloadJourney, resetJourneyState } from "@/hooks/use-journey";
import { reloadQuests, resetQuestsState } from "@/hooks/use-quests";
import { reloadSkills, resetSkillsState } from "@/hooks/use-skills";
import { makeJourneyFixture } from "@/test/fixtures";

describe("QuestsManager", () => {
  beforeEach(async () => {
    window.localStorage.clear();
    await indexedDbJourneyRepository.clear();
    resetJourneyState();
    resetQuestsState();
    resetGoalsState();
    resetSkillsState();
  });

  afterEach(async () => {
    window.localStorage.clear();
    await indexedDbJourneyRepository.clear();
    resetJourneyState();
    resetQuestsState();
    resetGoalsState();
    resetSkillsState();
  });

  it("renders empty state with onboarding link when no journey exists", async () => {
    await reloadJourney();
    render(<QuestsManager />);

    expect(
      await screen.findByText(/Your journey has not started yet/i),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Start Your Journey/i }),
    ).toBeInTheDocument();
  });

  it("renders demo mode with simulated tasks and does not touch IndexedDB", async () => {
    const user = userEvent.setup();
    render(<QuestsManager isDemo />);

    expect(screen.getByText(/Demo mode/i)).toBeInTheDocument();
    expect(screen.getByText("Quests & Operations")).toBeInTheDocument();

    // Check that demo starter tasks are visible
    const taskItem = screen.getByText("Learn SQL JOIN");
    expect(taskItem).toBeInTheDocument();

    // Find the complete checkbox for this demo task
    const completeBtn = screen.getByTestId("quest-toggle-demo-quest-sql");
    await user.click(completeBtn);

    // Should show celebration banner with +20 XP
    expect(await screen.findByText(/\+20 XP Earned!/i)).toBeInTheDocument();

    // Verify IndexedDB remains untouched
    const dbJourney = await indexedDbJourneyRepository.load();
    expect(dbJourney).toBeNull();
  });

  it("completes a quest and awards XP in real mode", async () => {
    const user = userEvent.setup();
    const fixture = makeJourneyFixture();
    await indexedDbJourneyRepository.save(fixture);
    await reloadJourney();
    await reloadQuests();
    await reloadGoals();
    await reloadSkills();

    render(<QuestsManager />);

    // Starter quest is present
    expect(
      await screen.findByText("Map your internship targets"),
    ).toBeInTheDocument();

    // Complete the task
    const starterTaskId = fixture.tasks[0].id;
    const completeBtn = screen.getByTestId(`quest-toggle-${starterTaskId}`);
    await user.click(completeBtn);

    // Verify celebratory toast
    expect(await screen.findByText(/\+20 XP Earned!/i, {}, { timeout: 4000 })).toBeInTheDocument();

    // Verify persisted in database
    await waitFor(async () => {
      const loaded = await indexedDbJourneyRepository.load();
      expect(loaded?.profile.totalXp).toBe(20);
      const quest = loaded?.tasks.find((t) => t.id === starterTaskId);
      expect(quest?.status).toBe("completed");
    });
  });

  it("creates a new quest via modal and saves to IndexedDB", async () => {
    const user = userEvent.setup();
    const fixture = makeJourneyFixture();
    await indexedDbJourneyRepository.save(fixture);
    await reloadJourney();
    await reloadQuests();
    await reloadGoals();
    await reloadSkills();

    render(<QuestsManager />);

    expect(
      await screen.findByText("Map your internship targets"),
    ).toBeInTheDocument();

    // Click "New Quest"
    const newQuestBtn = screen.getByRole("button", { name: /New Quest/i });
    await user.click(newQuestBtn);

    // Modal opens
    expect(
      screen.getByRole("heading", { name: "New Quest" }),
    ).toBeInTheDocument();

    const titleInput = screen.getByLabelText(/Quest Title/i);
    await user.type(titleInput, "Deploy First Machine Learning Model");

    // Select 45m preset
    const preset45 = screen.getByRole("button", { name: "45m" });
    await user.click(preset45);

    // Submit modal
    const submitBtn = screen.getByRole("button", { name: "Create Quest" });
    await user.click(submitBtn);

    // Verify quest appears in UI
    expect(
      await screen.findByText("Deploy First Machine Learning Model"),
    ).toBeInTheDocument();

    // Verify in IndexedDB
    await waitFor(async () => {
      const loaded = await indexedDbJourneyRepository.load();
      const created = loaded?.tasks.find(
        (t) => t.title === "Deploy First Machine Learning Model",
      );
      expect(created).toBeDefined();
      expect(created?.estimatedMinutes).toBe(45);
    });
  });

  it("filters quests by tabs (All, Todo, In Progress, Completed)", async () => {
    const user = userEvent.setup();
    render(<QuestsManager isDemo />);

    // Initially on "All"
    expect(screen.getByText("Learn SQL JOIN")).toBeInTheDocument();

    // Switch to Completed tab
    const completedTab = screen.getByRole("button", { name: /Completed Log/i });
    await user.click(completedTab);

    // None completed yet
    expect(screen.getByText("No quests found")).toBeInTheDocument();

    // Switch to All tab and complete one task
    const allTab = screen.getByRole("button", { name: /All Quests/i });
    await user.click(allTab);

    const completeBtn = screen.getByTestId("quest-toggle-demo-quest-sql");
    await user.click(completeBtn);

    // Switch back to Completed tab
    await user.click(completedTab);
    expect(screen.getByText("Learn SQL JOIN")).toBeInTheDocument();
  });
});

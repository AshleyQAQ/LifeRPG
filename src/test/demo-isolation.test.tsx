import { createElement } from "react";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import DemoDashboardPage from "@/app/(app)/demo/page";
import DemoGoalsPage from "@/app/(app)/demo/goals/page";
import DemoQuestsPage from "@/app/(app)/demo/quests/page";
import DemoReportsPage from "@/app/(app)/demo/reports/page";
import DemoSettingsPage from "@/app/(app)/demo/settings/page";
import DemoSkillsPage from "@/app/(app)/demo/skills/page";
import { AiQuestGeneratorModal } from "@/components/ai/ai-quest-generator-modal";
import * as databaseModule from "@/data/db/database";
import { JOURNEY_STORAGE_KEY } from "@/data/local-storage-journey-repository";
import { aiConfigRepository } from "@/domain/ai/ai-config-repository";
import { demoJourney } from "@/lib/demo-journey";
import { makeJourneyFixture } from "@/test/fixtures";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));

describe("Demo persistence isolation", () => {
  let legacyData: string;

  beforeEach(() => {
    window.localStorage.clear();
    legacyData = JSON.stringify(makeJourneyFixture());
    window.localStorage.setItem(JOURNEY_STORAGE_KEY, legacyData);
    vi.spyOn(databaseModule, "getDatabase");
    vi.spyOn(aiConfigRepository, "getSyncConfig");
    vi.spyOn(aiConfigRepository, "getConfig");
    vi.spyOn(aiConfigRepository, "saveConfig");
  });

  afterEach(() => {
    cleanup();
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  function expectPersonalStorageUntouched() {
    expect(databaseModule.getDatabase).not.toHaveBeenCalled();
    expect(aiConfigRepository.getSyncConfig).not.toHaveBeenCalled();
    expect(aiConfigRepository.getConfig).not.toHaveBeenCalled();
    expect(aiConfigRepository.saveConfig).not.toHaveBeenCalled();
    expect(window.localStorage.getItem(JOURNEY_STORAGE_KEY)).toBe(legacyData);
    expect(window.localStorage.length).toBe(1);
  }

  it.each([
    ["dashboard", DemoDashboardPage],
    ["goals", DemoGoalsPage],
    ["quests", DemoQuestsPage],
    ["skills", DemoSkillsPage],
    ["reports", DemoReportsPage],
    ["settings", DemoSettingsPage],
  ] as const)("opens the %s demo without reading, creating, or migrating personal storage", async (_, Page) => {
    render(createElement(Page));

    await waitFor(() => {
      expect(screen.getAllByText(/demo mode/i).length).toBeGreaterThan(0);
    });
    expectPersonalStorageUntouched();
  });

  it("completes a demo quest entirely in memory", async () => {
    const user = userEvent.setup();
    render(<DemoDashboardPage />);

    await user.click(screen.getByRole("button", {
      name: `Mark "${demoJourney.tasks[0].title}" as complete`,
    }));

    expect(await screen.findByText(/Quest completed!/i)).toBeInTheDocument();
    expectPersonalStorageUntouched();
  });

  it("generates demo quest suggestions using only the offline provider", async () => {
    render(
      <AiQuestGeneratorModal
        isOpen
        isDemo
        onClose={() => undefined}
        onAddQuests={() => undefined}
        activeGoals={[demoJourney.mainGoal]}
        skills={demoJourney.skills}
        currentLevel={demoJourney.profile.level}
        recentTasks={demoJourney.tasks}
      />,
    );

    expect(await screen.findByRole("button", { name: /Add 3 Quests/i })).toBeInTheDocument();
    expectPersonalStorageUntouched();
  });
});

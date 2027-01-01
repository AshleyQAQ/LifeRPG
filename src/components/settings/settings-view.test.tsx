import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { SettingsView } from "@/components/settings/settings-view";
import { indexedDbJourneyRepository } from "@/data/repositories/indexed-db-journey-repository";
import { reloadGoals, resetGoalsState } from "@/hooks/use-goals";
import { reloadJourney, resetJourneyState } from "@/hooks/use-journey";
import { reloadQuests, resetQuestsState } from "@/hooks/use-quests";
import { reloadSkills, resetSkillsState } from "@/hooks/use-skills";
import { makeJourneyFixture } from "@/test/fixtures";
import type { LifeRpgBackup } from "@/types/journey";

// Mock router
const pushMock = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: pushMock,
    replace: vi.fn(),
  }),
  usePathname: () => "/settings",
}));

describe("SettingsView", () => {
  beforeEach(async () => {
    window.localStorage.clear();
    await indexedDbJourneyRepository.clear();
    resetJourneyState();
    resetQuestsState();
    resetGoalsState();
    resetSkillsState();
    pushMock.mockClear();
  });

  afterEach(async () => {
    window.localStorage.clear();
    await indexedDbJourneyRepository.clear();
    resetJourneyState();
    resetQuestsState();
    resetGoalsState();
    resetSkillsState();
    vi.restoreAllMocks();
  });

  it("renders Settings data center and all 4 operational cards", async () => {
    render(<SettingsView isDemo />);

    expect(screen.getByText("Settings & Data Center")).toBeInTheDocument();
    expect(screen.getByText("Demo mode.")).toBeInTheDocument();

    // 1. Storage Stats Card
    expect(
      screen.getByText("Local Storage & Database Health"),
    ).toBeInTheDocument();
    expect(screen.getByText("Demo Memory Store")).toBeInTheDocument();

    // 2. Backup Card
    expect(screen.getByText("Backup & Export Journey")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Download JSON Backup/i }),
    ).toBeInTheDocument();

    // 3. Restore Card
    expect(screen.getByText("Restore & Import Backup")).toBeInTheDocument();

    // 4. Danger Zone
    expect(screen.getByText(/Danger Zone · Reset LifeRPG/i)).toBeInTheDocument();
  });

  it("handles valid backup file import with preview and confirmation", async () => {
    const user = userEvent.setup();
    const fixture = makeJourneyFixture();
    await indexedDbJourneyRepository.save(fixture);
    await reloadJourney();
    await reloadQuests();
    await reloadGoals();
    await reloadSkills();

    render(<SettingsView />);

    const sampleBackup: LifeRpgBackup = {
      format: "liferpg-backup",
      version: 1,
      exportedAt: new Date().toISOString(),
      appVersion: "0.1.0",
      data: {
        profile: {
          id: "imported-prof",
          nickname: "Kaelen",
          currentRole: "working-professional",
          field: "Bioinformatics",
          weeklyTime: "15-20",
          level: 4,
          totalXp: 380,
          createdAt: new Date().toISOString(),
        },
        goals: [
          {
            id: "g-bio",
            title: "Genomic Pipeline Mastery",
            description: "Nextflow and Python",
            progress: 45,
            status: "active",
            isMain: true,
            createdAt: new Date().toISOString(),
          },
        ],
        skills: [
          {
            id: "s-bio",
            name: "Biopython",
            description: "Sequence analysis",
            level: 3,
            progress: 60,
            status: "learning",
          },
        ],
        tasks: [
          {
            id: "t-bio",
            title: "Assemble FASTA dataset",
            description: "QC check",
            estimatedMinutes: 30,
            xpReward: 30,
            status: "todo",
          },
        ],
        xpEvents: [],
      },
    };

    // Simulate selecting file
    const file = new File(
      [JSON.stringify(sampleBackup, null, 2)],
      "backup.json",
      { type: "application/json" },
    );

    const fileInput = document.getElementById("backup-file-input") as HTMLInputElement;
    expect(fileInput).toBeInTheDocument();

    fireEvent.change(fileInput, { target: { files: [file] } });

    // Backup preview should appear
    expect(await screen.findByText("Valid Backup Verified")).toBeInTheDocument();
    expect(screen.getByText("Kaelen")).toBeInTheDocument();
    expect(screen.getByText(/Level 4 · 380 XP/i)).toBeInTheDocument();

    // Click "Restore this Journey"
    const restoreTriggerBtn = screen.getByRole("button", {
      name: /Restore this Journey/i,
    });
    await user.click(restoreTriggerBtn);

    // Confirmation modal opens
    expect(
      screen.getByRole("heading", { name: "Confirm Database Overwrite" }),
    ).toBeInTheDocument();

    // Confirm restore
    const confirmBtn = screen.getByRole("button", {
      name: "Yes, Restore Journey",
    });
    await user.click(confirmBtn);

    // Verify success banner appears
    expect(
      await screen.findByText(/Backup successfully restored!/i),
    ).toBeInTheDocument();

    // Verify IndexedDB now contains restored data
    await waitFor(async () => {
      const loaded = await indexedDbJourneyRepository.load();
      expect(loaded?.profile.nickname).toBe("Kaelen");
      expect(loaded?.mainGoal.title).toBe("Genomic Pipeline Mastery");
    });
  });

  it("displays validation error when importing an invalid backup file", async () => {
    render(<SettingsView />);

    const badFile = new File(["{ malformed-json: }"], "corrupted.json", {
      type: "application/json",
    });

    const fileInput = document.getElementById("backup-file-input") as HTMLInputElement;
    fireEvent.change(fileInput, { target: { files: [badFile] } });

    expect(
      await screen.findByText("Backup Validation Failed"),
    ).toBeInTheDocument();
    expect(screen.getByText(/Not a valid JSON document/i)).toBeInTheDocument();
  });

  it("handles Danger Zone reset journey with confirmation", async () => {
    const user = userEvent.setup();
    const fixture = makeJourneyFixture();
    await indexedDbJourneyRepository.save(fixture);

    render(<SettingsView />);

    const resetTriggerBtn = screen.getByRole("button", {
      name: /Reset LifeRPG/i,
    });
    await user.click(resetTriggerBtn);

    expect(
      screen.getByRole("heading", { name: "Reset LifeRPG?" }),
    ).toBeInTheDocument();

    const confirmDeleteBtn = screen.getByRole("button", {
      name: "Yes, Reset LifeRPG",
    });
    await user.click(confirmDeleteBtn);

    await waitFor(async () => {
      const loaded = await indexedDbJourneyRepository.load();
      expect(loaded).toBeNull();
      expect(pushMock).toHaveBeenCalledWith("/onboarding");
    });
  });
});

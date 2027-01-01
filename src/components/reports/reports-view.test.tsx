import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ReportsView } from "@/components/reports/reports-view";
import { indexedDbJourneyRepository } from "@/data/repositories/indexed-db-journey-repository";
import { reloadGoals, resetGoalsState } from "@/hooks/use-goals";
import { reloadJourney, resetJourneyState } from "@/hooks/use-journey";
import { reloadQuests, resetQuestsState } from "@/hooks/use-quests";
import { reloadSkills, resetSkillsState } from "@/hooks/use-skills";
import { makeJourneyFixture } from "@/test/fixtures";

describe("ReportsView", () => {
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
    vi.restoreAllMocks();
  });

  it("renders empty state with onboarding link when no journey exists", async () => {
    await reloadJourney();
    render(<ReportsView />);

    expect(
      await screen.findByText(/Your journey has not started yet/i),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Start Your Journey/i }),
    ).toBeInTheDocument();
  });

  it("renders demo mode with simulated analytics, charts, and tracks", async () => {
    render(<ReportsView isDemo />);

    expect(screen.getByText(/Demo mode/i)).toBeInTheDocument();
    expect(screen.getByText("Growth Chronicle & Debrief")).toBeInTheDocument();

    // Verify Key Performance Cards
    expect(screen.getByText("XP Harvested")).toBeInTheDocument();
    expect(screen.getByText("Focus Time Invested")).toBeInTheDocument();
    expect(screen.getByText("Quests Conquered")).toBeInTheDocument();
    expect(screen.getByText("Consistency Score")).toBeInTheDocument();

    // Verify Chart
    expect(screen.getByText("Daily XP Harvest Trend")).toBeInTheDocument();

    // Verify Tracks & Primary Pillars
    expect(screen.getByText("Skill Tree Tracks & Domains")).toBeInTheDocument();
    expect(screen.getByText("Primary Pillars & Masteries")).toBeInTheDocument();

    // Verify Achievements
    expect(
      screen.getByText("Chronicle of Milestone Achievements"),
    ).toBeInTheDocument();
  });

  it("switches period tabs (This Week, Last 7 Days, All Time)", async () => {
    const user = userEvent.setup();
    render(<ReportsView isDemo />);

    const allTimeTab = screen.getByRole("button", { name: "All Time" });
    await user.click(allTimeTab);

    expect(screen.getByText("Lifetime XP")).toBeInTheDocument();

    const last7DaysTab = screen.getByRole("button", { name: "Last 7 Days" });
    await user.click(last7DaysTab);

    expect(screen.getByText("XP Harvested")).toBeInTheDocument();
  });

  it("copies weekly summary report to clipboard", async () => {
    const user = userEvent.setup();
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: writeTextMock,
      },
      configurable: true,
      writable: true,
    });

    render(<ReportsView isDemo />);

    const copyBtn = screen.getByRole("button", { name: /Copy Weekly Summary/i });
    await user.click(copyBtn);

    expect(writeTextMock).toHaveBeenCalledTimes(1);
    const copiedText = writeTextMock.mock.calls[0][0];
    expect(copiedText).toContain("LifeRPG Growth Chronicle");
    expect(copiedText).toContain("XP Harvested");

    expect(await screen.findByText("Copied to Clipboard!")).toBeInTheDocument();
  });

  it("renders real user journey reports from IndexedDB", async () => {
    const fixture = makeJourneyFixture();
    await indexedDbJourneyRepository.save(fixture);
    await reloadJourney();
    await reloadQuests();
    await reloadGoals();
    await reloadSkills();

    render(<ReportsView />);

    expect(
      await screen.findByText("Growth Chronicle & Debrief"),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Demo mode/i)).not.toBeInTheDocument();

    // Real user skills appear
    expect(screen.getByText("Python")).toBeInTheDocument();
  });
});

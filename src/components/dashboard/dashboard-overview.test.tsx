import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";

import { DashboardOverview } from "@/components/dashboard/dashboard-overview";
import { browserJourneyRepository } from "@/data/local-storage-journey-repository";
import { indexedDbJourneyRepository } from "@/data/repositories/indexed-db-journey-repository";
import { buildJourneyFromOnboarding } from "@/domain/onboarding/create-journey";
import { demoJourney } from "@/lib/demo-journey";
import { completeDraft, makeJourneyFixture } from "@/test/fixtures";

describe("DashboardOverview", () => {
  beforeEach(async () => {
    window.localStorage.clear();
    await indexedDbJourneyRepository.clear();
  });

  it("renders demo data without overwriting the real user journey", async () => {
    let id = 0;
    const realJourney = buildJourneyFromOnboarding(completeDraft, {
      createId: () => `real-${++id}`,
      now: () => new Date("2026-10-01T00:00:00.000Z"),
    });
    await indexedDbJourneyRepository.save(realJourney);
    browserJourneyRepository.save(realJourney);

    render(<DashboardOverview journey={demoJourney} isDemo />);

    expect(screen.getByRole("heading", { name: "Hi, Alex" })).toBeInTheDocument();
    expect(browserJourneyRepository.load()).toEqual(realJourney);
    const idbJourney = await indexedDbJourneyRepository.load();
    expect(idbJourney?.profile.nickname).toBe("Mina");
    expect(idbJourney?.mainGoal.title).toBe("Get a Data Science Internship");
    expect(idbJourney?.skills).toHaveLength(4);
    expect(idbJourney?.tasks).toHaveLength(3);
  });

  it("allows completing a quest and awards XP in IndexedDB", async () => {
    const user = userEvent.setup();
    const fixture = makeJourneyFixture();
    await indexedDbJourneyRepository.save(fixture);

    render(<DashboardOverview journey={fixture} />);

    expect(screen.getByRole("heading", { name: "Hi, Mina" })).toBeInTheDocument();
    expect(screen.getByText("Level 1")).toBeInTheDocument();

    const firstTask = fixture.tasks[0];
    const checkButton = screen.getByRole("button", {
      name: `Mark "${firstTask.title}" as complete`,
    });
    await user.click(checkButton);

    expect(await screen.findByText(/Quest completed!/i)).toBeInTheDocument();

    const loaded = await indexedDbJourneyRepository.load();
    const updatedTask = loaded?.tasks.find((t) => t.id === firstTask.id);
    expect(updatedTask?.status).toBe("completed");
    expect(loaded?.profile.totalXp).toBe(firstTask.xpReward);
  });
});

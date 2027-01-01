import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { GoalsManager } from "@/components/goals/goals-manager";
import { indexedDbJourneyRepository } from "@/data/repositories/indexed-db-journey-repository";
import { makeJourneyFixture } from "@/test/fixtures";

describe("GoalsManager", () => {
  beforeEach(async () => {
    window.localStorage.clear();
    await indexedDbJourneyRepository.clear();
  });

  afterEach(async () => {
    window.localStorage.clear();
    await indexedDbJourneyRepository.clear();
  });

  it("renders Main Quest hero and allows quick progress boost", async () => {
    const user = userEvent.setup();
    const fixture = makeJourneyFixture();
    await indexedDbJourneyRepository.save(fixture);

    render(<GoalsManager />);

    expect(await screen.findByText("Get a Data Science Internship")).toBeInTheDocument();
    expect(screen.getByText("PRIMARY MAIN QUEST")).toBeInTheDocument();

    const boostButton = screen.getByRole("button", { name: "+10%" });
    await user.click(boostButton);

    const loaded = await indexedDbJourneyRepository.load();
    expect(loaded?.mainGoal.progress).toBe(10);
  });

  it("renders Demo goals in demo mode without touching IndexedDB", async () => {
    render(<GoalsManager isDemo />);

    expect(screen.getByText(/Demo mode/i)).toBeInTheDocument();
    expect(screen.getByText("Get a Data Science Internship")).toBeInTheDocument();

    const dbJourney = await indexedDbJourneyRepository.load();
    expect(dbJourney).toBeNull();
  });
});

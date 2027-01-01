import { describe, expect, it } from "vitest";

import type { JourneyRepository } from "@/data/journey-repository";
import { createJourneyFromOnboarding } from "@/domain/onboarding/create-journey";
import { completeDraft } from "@/test/fixtures";
import type { JourneyData } from "@/types/journey";

describe("createJourneyFromOnboarding", () => {
  it("creates and saves a local profile, goal, skills, and starter quests", async () => {
    let saved: JourneyData | null = null;
    let id = 0;
    const repository: JourneyRepository = {
      load: () => saved,
      save: (journey) => {
        saved = journey;
      },
      clear: () => {
        saved = null;
      },
    };

    const journey = await createJourneyFromOnboarding(completeDraft, repository, {
      now: () => new Date("2026-10-01T00:00:00.000Z"),
      createId: () => `test-${++id}`,
    });

    expect(saved).toEqual(journey);
    expect(journey.profile).toMatchObject({
      nickname: "Mina",
      level: 1,
      totalXp: 0,
    });
    expect(journey.mainGoal.title).toBe("Get a Data Science Internship");
    expect(journey.skills).toHaveLength(4);
    expect(journey.skills.find((skill) => skill.name === "SQL")).toMatchObject({
      level: 5,
      progress: 80,
    });
    expect(journey.tasks).toHaveLength(3);
  });
});

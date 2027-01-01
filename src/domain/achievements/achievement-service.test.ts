import { describe, expect, it } from "vitest";

import {
  ACHIEVEMENTS,
  getUnlockedAchievementIds,
  getUnlockedRewardIds,
} from "./achievement-service";
import { makeJourneyFixture } from "@/test/fixtures";

describe("Achievement & Wardrobe Service", () => {
  const getFreshJourney = () =>
    makeJourneyFixture({
      profile: {
        id: "p1",
        nickname: "Alex",
        currentRole: "undergraduate",
        field: "Computer Science",
        weeklyTime: "10-15",
        level: 1,
        totalXp: 50,
        createdAt: new Date().toISOString(),
      },
      mainGoal: {
        id: "g1",
        profileId: "p1",
        title: "Data Science Internship",
        description: "Secure a summer data science internship",
        category: "career",
        progress: 20,
        targetDate: "2026-12-31",
        status: "active",
        isMain: true,
        roleTag: "Software Engineer",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    });

  it("defines 4 core milestone achievements with corresponding accessory rewards", () => {
    expect(ACHIEVEMENTS).toHaveLength(4);
    const rewardIds = ACHIEVEMENTS.map((a) => a.rewardId);
    expect(rewardIds).toContain("gold-glasses");
    expect(rewardIds).toContain("dev-cape");
    expect(rewardIds).toContain("flame-staff");
    expect(rewardIds).toContain("champion-crown");
  });

  it("evaluates locked state correctly for a beginner player", () => {
    const journey = getFreshJourney();
    const unlockedIds = getUnlockedAchievementIds(journey);
    const unlockedRewards = getUnlockedRewardIds(journey);

    expect(unlockedIds).toEqual([]);
    expect(unlockedRewards).toEqual([]);
  });

  it("unlocks gold-glasses when reaching level 2", () => {
    const journey = getFreshJourney();
    journey.profile.level = 2;
    journey.profile.totalXp = 110;

    const unlockedRewards = getUnlockedRewardIds(journey);
    expect(unlockedRewards).toContain("gold-glasses");
  });

  it("unlocks dev-cape when completing 3 or more quests", () => {
    const journey = getFreshJourney();
    journey.tasks = journey.tasks.map((t, idx) =>
      idx < 3 ? { ...t, status: "completed" as const } : t,
    );

    const unlockedRewards = getUnlockedRewardIds(journey);
    expect(unlockedRewards).toContain("dev-cape");
  });

  it("unlocks flame-staff when reaching 150+ total XP", () => {
    const journey = getFreshJourney();
    journey.profile.totalXp = 180;

    const unlockedRewards = getUnlockedRewardIds(journey);
    expect(unlockedRewards).toContain("flame-staff");
  });

  it("unlocks champion-crown when any goal reaches 50% or higher", () => {
    const journey = getFreshJourney();
    journey.mainGoal.progress = 55;

    const unlockedRewards = getUnlockedRewardIds(journey);
    expect(unlockedRewards).toContain("champion-crown");
  });

  it("handles null/undefined journey gracefully", () => {
    expect(getUnlockedAchievementIds(null)).toEqual([]);
    expect(getUnlockedRewardIds(undefined)).toEqual([]);
  });
});

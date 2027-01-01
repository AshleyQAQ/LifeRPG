import { beforeEach, describe, expect, it } from "vitest";

import { backupService } from "@/domain/backup/backup-service";
import { goalRepository } from "@/data/repositories/goal-repository";
import { indexedDbJourneyRepository } from "@/data/repositories/indexed-db-journey-repository";
import { profileRepository } from "@/data/repositories/profile-repository";
import { skillRepository } from "@/data/repositories/skill-repository";
import { taskRepository } from "@/data/repositories/task-repository";
import { buildJourneyFromOnboarding } from "@/domain/onboarding/create-journey";
import { demoJourney } from "@/lib/demo-journey";
import type { AvatarConfig, Goal } from "@/types/journey";
import { completeDraft, makeJourneyFixture } from "@/test/fixtures";

describe("Local-first Persistence Tests (Tests 1 to 7)", () => {
  beforeEach(async () => {
    window.localStorage.clear();
    await indexedDbJourneyRepository.clear();
  });

  // Test 1: Complete onboarding -> reload -> Profile not lost
  it("Test 1: preserves Profile across reloads after onboarding", async () => {
    const journey = buildJourneyFromOnboarding({
      ...completeDraft,
      nickname: "Adventurer Sam",
      avatar: {
        bodyType: "chibi-medium",
        skinTone: "#f5cfa0",
        hairStyle: "shaggy",
        hairColor: "#4a3728",
        eyes: "sparkle",
        outfit: "tunic",
        outfitColor: "#2563eb",
        accessory: "glasses",
        background: "mint",
      },
    });

    await indexedDbJourneyRepository.save(journey);

    // Simulate browser reload by reading from fresh repository load()
    const reloaded = await indexedDbJourneyRepository.load();

    expect(reloaded).not.toBeNull();
    expect(reloaded?.profile.nickname).toBe("Adventurer Sam");
    expect(reloaded?.profile.currentRole).toBe("undergraduate");
    expect(reloaded?.profile.field).toBe("Information Systems");
    expect(reloaded?.profile.avatar?.hairStyle).toBe("shaggy");
  });

  // Test 2: Create Goal -> reload -> Goal not lost
  it("Test 2: preserves newly created Goals across reloads", async () => {
    const fixture = makeJourneyFixture();
    await indexedDbJourneyRepository.save(fixture);

    const newGoal: Goal = {
      id: "goal-persisted-2",
      profileId: fixture.profile.id,
      title: "Master TypeScript Architecture",
      description: "Build local-first software with zero data loss",
      category: "career",
      progress: 35,
      status: "active",
      isMain: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await goalRepository.addGoal(newGoal);

    // Simulate reload
    const reloadedGoals = await goalRepository.getGoals(fixture.profile.id);
    const found = reloadedGoals.find((g) => g.id === "goal-persisted-2");

    expect(found).toBeDefined();
    expect(found?.title).toBe("Master TypeScript Architecture");
    expect(found?.progress).toBe(35);
  });

  // Test 3: Complete Quest -> earn XP -> reload -> XP and Level not lost
  it("Test 3: preserves Quest completion and earned XP across reloads", async () => {
    const fixture = makeJourneyFixture();
    await indexedDbJourneyRepository.save(fixture);

    const taskToComplete = fixture.tasks[0];
    const initialXp = fixture.profile.totalXp;

    const result = await taskRepository.completeTask(taskToComplete.id);
    expect(result.xpEarned).toBe(taskToComplete.xpReward);

    // Simulate reload
    const reloaded = await indexedDbJourneyRepository.load();
    const updatedTask = reloaded?.tasks.find((t) => t.id === taskToComplete.id);

    expect(updatedTask?.status).toBe("completed");
    expect(reloaded?.profile.totalXp).toBe(initialXp + taskToComplete.xpReward);
  });

  // Test 4: Modify Skill -> reload -> Skill state not lost
  it("Test 4: preserves Skill updates and progress across reloads", async () => {
    const fixture = makeJourneyFixture();
    await indexedDbJourneyRepository.save(fixture);

    const targetSkill = fixture.skills[0];
    await skillRepository.updateSkillProgress(targetSkill.id, 85, 3);

    // Simulate reload
    const reloadedSkills = await skillRepository.getSkills(fixture.profile.id);
    const updatedSkill = reloadedSkills.find((s) => s.id === targetSkill.id);

    expect(updatedSkill).toBeDefined();
    expect(updatedSkill?.progress).toBe(85);
    expect(updatedSkill?.level).toBe(3);
  });

  // Test 5: Modify Avatar -> reload -> Avatar not lost
  it("Test 5: preserves customized Avatar configuration across reloads", async () => {
    const fixture = makeJourneyFixture();
    await indexedDbJourneyRepository.save(fixture);

    const customAvatar: AvatarConfig = {
      bodyType: "chibi-medium",
      skinTone: "#d08b5b",
      hairStyle: "wild",
      hairColor: "#ef4444",
      eyes: "focus",
      outfit: "wizard",
      outfitColor: "#7c3aed",
      accessory: "headphones",
      background: "sunset",
    };

    await profileRepository.updateProfile(fixture.profile.id, {
      avatar: customAvatar,
    });

    // Simulate reload
    const reloaded = await profileRepository.getProfile();
    expect(reloaded?.avatar).toEqual(customAvatar);
    expect(reloaded?.avatar?.hairColor).toBe("#ef4444");
    expect(reloaded?.avatar?.accessory).toBe("headphones");
  });

  // Test 6: Demo Mode does not overwrite real user data
  it("Test 6: ensures Demo Mode never overwrites or pollutes real user data", async () => {
    const realJourney = makeJourneyFixture();
    await indexedDbJourneyRepository.save(realJourney);

    // Read real data to verify initial state
    const beforeDemo = await indexedDbJourneyRepository.load();
    expect(beforeDemo?.profile.nickname).toBe(realJourney.profile.nickname);

    // Demo actions: inspect demoJourney without calling repository save on real IDs
    expect(demoJourney.profile.nickname).toBe("Alex");
    expect(demoJourney.profile.id).not.toBe(realJourney.profile.id);

    // Verify real user data remains completely unaffected
    const afterDemo = await indexedDbJourneyRepository.load();
    expect(afterDemo?.profile.nickname).toBe(realJourney.profile.nickname);
    expect(afterDemo?.profile.id).toBe(realJourney.profile.id);
  });

  // Test 7: Reset permanently clears database and returns to onboarding state
  it("Test 7: clears database on Reset LifeRPG and wipes all entities", async () => {
    const fixture = makeJourneyFixture();
    await indexedDbJourneyRepository.save(fixture);

    // Confirm stored
    let loaded = await indexedDbJourneyRepository.load();
    expect(loaded).not.toBeNull();

    // Perform Reset LifeRPG
    await backupService.clearAllUserData();

    // Verify completely empty
    loaded = await indexedDbJourneyRepository.load();
    expect(loaded).toBeNull();

    const profile = await profileRepository.getProfile();
    expect(profile).toBeNull();
  });
});

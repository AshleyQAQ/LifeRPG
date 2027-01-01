import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { LifeRpgDatabase } from "@/data/db/database";
import { BackupService } from "./backup-service";
import type { Goal, LifeRpgBackup, Profile, Quest, Skill, XpEvent } from "@/types/journey";

describe("BackupService", () => {
  let db: LifeRpgDatabase;
  let service: BackupService;

  beforeEach(() => {
    db = new LifeRpgDatabase(`backup-test-db-${Math.random()}`);
    service = new BackupService(db);
  });

  afterEach(async () => {
    await db.delete();
  });

  it("exports database data to valid LifeRpgBackup JSON structure", async () => {
    const profile: Profile = {
      id: "prof-1",
      nickname: "Aria",
      currentRole: "undergraduate",
      field: "Data Science",
      weeklyTime: "10-15",
      level: 3,
      totalXp: 280,
      createdAt: new Date().toISOString(),
    };
    const goal: Goal = {
      id: "goal-1",
      profileId: "prof-1",
      title: "Become ML Engineer",
      description: "Path",
      progress: 30,
      status: "active",
      isMain: true,
      createdAt: new Date().toISOString(),
    };
    const skill: Skill = {
      id: "skill-1",
      profileId: "prof-1",
      name: "Python",
      description: "Code",
      level: 4,
      progress: 50,
      status: "learning",
    };
    const task: Quest = {
      id: "task-1",
      profileId: "prof-1",
      title: "Clean dataset",
      description: "EDA",
      estimatedMinutes: 30,
      xpReward: 25,
      status: "todo",
    };
    const xpEvent: XpEvent = {
      id: "xp-1",
      profileId: "prof-1",
      amount: 25,
      source: "quest",
      description: "Clean dataset",
      createdAt: new Date().toISOString(),
    };

    await db.profiles.add(profile);
    await db.goals.add(goal);
    await db.skills.add(skill);
    await db.tasks.add(task);
    await db.xpEvents.add(xpEvent);

    const backup = await service.exportDatabaseToBackup();

    expect(backup.format).toBe("liferpg-backup");
    expect(backup.version).toBe(1);
    expect(backup.data.profile.nickname).toBe("Aria");
    expect(backup.data.goals).toHaveLength(1);
    expect(backup.data.skills).toHaveLength(1);
    expect(backup.data.tasks).toHaveLength(1);
    expect(backup.data.xpEvents).toHaveLength(1);
    expect(backup.stats?.totalSkills).toBe(1);
    expect(backup.stats?.totalXpEvents).toBe(1);
  });

  it("throws error when trying to export an empty database with no profile", async () => {
    await expect(service.exportDatabaseToBackup()).rejects.toThrow(
      /No active adventurer profile found/i,
    );
  });

  it("validates and parses valid backup JSON strings", () => {
    const validBackup: LifeRpgBackup = {
      format: "liferpg-backup",
      version: 1,
      exportedAt: new Date().toISOString(),
      appVersion: "0.1.0",
      data: {
        profile: {
          id: "p-1",
          nickname: "Hero",
          currentRole: "other",
          field: "Art",
          weeklyTime: "5-10",
          level: 1,
          totalXp: 0,
          createdAt: new Date().toISOString(),
        },
        goals: [],
        skills: [],
        tasks: [],
        xpEvents: [],
      },
    };

    const res = service.parseAndValidateBackup(JSON.stringify(validBackup));
    expect(res.success).toBe(true);
    if (res.success) {
      expect(res.backup.data.profile.nickname).toBe("Hero");
    }
  });

  it("accepts and normalizes legacy JourneyData JSON files", () => {
    const legacyJourney = {
      version: 1,
      profile: {
        id: "p-legacy",
        nickname: "Legacy Traveler",
        currentRole: "undergraduate",
        field: "CS",
        weeklyTime: "10-15",
        level: 2,
        totalXp: 150,
        createdAt: "2026-01-01T00:00:00.000Z",
      },
      mainGoal: {
        id: "g-main",
        title: "Learn Rust",
        description: "Systems programming",
        progress: 20,
        status: "active",
        isMain: true,
        createdAt: "2026-01-01T00:00:00.000Z",
      },
      skills: [],
      tasks: [],
      createdAt: "2026-01-01T00:00:00.000Z",
    };

    const res = service.parseAndValidateBackup(JSON.stringify(legacyJourney));
    expect(res.success).toBe(true);
    if (res.success) {
      expect(res.backup.data.profile.nickname).toBe("Legacy Traveler");
      expect(res.backup.data.goals[0].title).toBe("Learn Rust");
    }
  });

  it("rejects malformed or invalid JSON documents with friendly error messages", () => {
    const badJson = service.parseAndValidateBackup("not-json-content");
    expect(badJson.success).toBe(false);
    if (!badJson.success) {
      expect(badJson.error).toContain("Not a valid JSON document");
    }

    const invalidStructure = service.parseAndValidateBackup(
      JSON.stringify({ format: "unknown-app", random: 123 }),
    );
    expect(invalidStructure.success).toBe(false);
    if (!invalidStructure.success) {
      expect(invalidStructure.error).toContain("Validation failed");
    }
  });

  it("restores database cleanly from backup replacing previous data", async () => {
    // Initial profile
    await db.profiles.add({
      id: "old-p",
      nickname: "Old User",
      currentRole: "other",
      field: "Old",
      weeklyTime: "under-5",
      level: 1,
      totalXp: 0,
      createdAt: new Date().toISOString(),
    });

    const newBackup: LifeRpgBackup = {
      format: "liferpg-backup",
      version: 1,
      exportedAt: new Date().toISOString(),
      appVersion: "0.1.0",
      data: {
        profile: {
          id: "restored-p",
          nickname: "Restored Hero",
          currentRole: "working-professional",
          field: "AI Engineering",
          weeklyTime: "20-plus",
          level: 5,
          totalXp: 450,
          createdAt: new Date().toISOString(),
        },
        goals: [
          {
            id: "g-restored",
            title: "Build Production Agent",
            description: "Full stack",
            progress: 50,
            status: "active",
            isMain: true,
            createdAt: new Date().toISOString(),
          },
        ],
        skills: [],
        tasks: [],
        xpEvents: [],
      },
    };

    await service.restoreDatabaseFromBackup(newBackup);

    const profiles = await db.profiles.toArray();
    expect(profiles).toHaveLength(1);
    expect(profiles[0].nickname).toBe("Restored Hero");

    const goals = await db.goals.toArray();
    expect(goals).toHaveLength(1);
    expect(goals[0].title).toBe("Build Production Agent");
  });

  it("clears all user data completely", async () => {
    await db.profiles.add({
      id: "p-clear",
      nickname: "To Clear",
      currentRole: "other",
      field: "General",
      weeklyTime: "under-5",
      level: 1,
      totalXp: 0,
      createdAt: new Date().toISOString(),
    });

    await service.clearAllUserData();

    const profiles = await db.profiles.toArray();
    expect(profiles).toHaveLength(0);
  });
});

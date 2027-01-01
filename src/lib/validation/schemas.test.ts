import { describe, expect, it } from "vitest";

import {
  goalSchema,
  journeyDataSchema,
  lifeRpgBackupSchema,
  profileSchema,
  questSchema,
  skillSchema,
  validateJourneyData,
  xpEventSchema,
} from "./schemas";
import { makeJourneyFixture } from "@/test/fixtures";

describe("schemas validation", () => {
  it("validates a complete JourneyData fixture successfully", () => {
    const fixture = makeJourneyFixture();
    const result = validateJourneyData(fixture);
    expect(result.profile.nickname).toBe("Mina");
    expect(result.mainGoal.title).toBe("Get a Data Science Internship");
    expect(result.skills).toHaveLength(4);
    expect(result.tasks).toHaveLength(3);

    const parsed = journeyDataSchema.parse(fixture);
    expect(parsed.version).toBe(1);
  });

  it("rejects journey data with invalid version", () => {
    const fixture = { ...makeJourneyFixture(), version: 2 };
    expect(() => validateJourneyData(fixture)).toThrow();
  });

  it("rejects malformed timestamps and impossible calendar dates", () => {
    const fixture = makeJourneyFixture();
    for (const createdAt of ["yesterday", "2026-02-30T12:00:00Z", "2026-10-01"]) {
      expect(profileSchema.safeParse({ ...fixture.profile, createdAt }).success).toBe(false);
    }
    expect(profileSchema.safeParse({
      ...fixture.profile,
      createdAt: "2026-10-01T20:00:00+08:00",
    }).success).toBe(true);
    expect(goalSchema.safeParse({
      ...fixture.mainGoal,
      targetDate: "2026-02-30",
    }).success).toBe(false);
  });

  it("rejects blank IDs without rewriting valid opaque identifiers", () => {
    const fixture = makeJourneyFixture();
    expect(profileSchema.safeParse({ ...fixture.profile, id: "  " }).success).toBe(false);
    expect(skillSchema.safeParse({ ...fixture.skills[0], goalId: " " }).success).toBe(false);
    expect(profileSchema.parse({ ...fixture.profile, id: "opaque-id" }).id).toBe("opaque-id");
  });

  it("rejects duplicate skill and task IDs within a journey", () => {
    const fixture = makeJourneyFixture();
    expect(journeyDataSchema.safeParse({
      ...fixture,
      skills: [fixture.skills[0], fixture.skills[0]],
    }).success).toBe(false);
    expect(journeyDataSchema.safeParse({
      ...fixture,
      tasks: [fixture.tasks[0], fixture.tasks[0]],
    }).success).toBe(false);
  });

  it("rejects cross-profile main goals, skills, and tasks", () => {
    const fixture = makeJourneyFixture();
    expect(journeyDataSchema.safeParse({
      ...fixture,
      mainGoal: { ...fixture.mainGoal, profileId: "other-profile" },
    }).success).toBe(false);
    expect(journeyDataSchema.safeParse({
      ...fixture,
      skills: [{ ...fixture.skills[0], profileId: "other-profile" }],
    }).success).toBe(false);
    expect(journeyDataSchema.safeParse({
      ...fixture,
      tasks: [{ ...fixture.tasks[0], profileId: "other-profile" }],
    }).success).toBe(false);
  });

  it("accepts legacy missing ownership and multiple goal references", () => {
    const fixture = makeJourneyFixture();
    const legacy = {
      ...fixture,
      mainGoal: { ...fixture.mainGoal, profileId: undefined },
      skills: [{ ...fixture.skills[0], profileId: undefined, goalId: "secondary-goal" }],
      tasks: [{ ...fixture.tasks[0], profileId: undefined, goalId: "secondary-goal" }],
    };
    expect(journeyDataSchema.safeParse(legacy).success).toBe(true);
  });

  it("rejects duplicate backup records and cross-profile XP events", () => {
    const fixture = makeJourneyFixture();
    const event = {
      id: "xp-1",
      profileId: fixture.profile.id,
      source: "quest",
      amount: 20,
      description: "Quest complete",
      createdAt: fixture.createdAt,
    };
    const backup = {
      format: "liferpg-backup",
      version: 1,
      exportedAt: fixture.createdAt,
      data: {
        profile: fixture.profile,
        goals: [fixture.mainGoal],
        skills: fixture.skills,
        tasks: fixture.tasks,
        xpEvents: [event],
      },
    };
    expect(lifeRpgBackupSchema.safeParse(backup).success).toBe(true);
    expect(lifeRpgBackupSchema.safeParse({
      ...backup,
      data: { ...backup.data, goals: [fixture.mainGoal, fixture.mainGoal] },
    }).success).toBe(false);
    expect(lifeRpgBackupSchema.safeParse({
      ...backup,
      data: { ...backup.data, xpEvents: [{ ...event, profileId: "other-profile" }] },
    }).success).toBe(false);
  });

  it("rejects duplicate setting keys in backups", () => {
    const fixture = makeJourneyFixture();
    const setting = { key: "theme", value: "dark", updatedAt: fixture.createdAt };
    expect(lifeRpgBackupSchema.safeParse({
      format: "liferpg-backup",
      version: 1,
      exportedAt: fixture.createdAt,
      data: {
        profile: fixture.profile,
        goals: [],
        skills: [],
        tasks: [],
        xpEvents: [],
        settings: [setting, setting],
      },
    }).success).toBe(false);
  });

  it("validates profile schema and enforces constraints", () => {
    const validProfile = {
      id: "p-1",
      nickname: "Jordan",
      currentRole: "undergraduate",
      field: "CS",
      weeklyTime: "10-15",
      level: 1,
      totalXp: 0,
      createdAt: new Date().toISOString(),
    };
    expect(profileSchema.parse(validProfile).nickname).toBe("Jordan");

    expect(() =>
      profileSchema.parse({ ...validProfile, level: 0 }),
    ).toThrow();

    expect(() =>
      profileSchema.parse({ ...validProfile, currentRole: "invalid-role" }),
    ).toThrow();
  });

  it("validates goal schema", () => {
    const validGoal = {
      id: "g-1",
      title: "Learn Rust",
      description: "Systems programming",
      progress: 45,
      status: "active",
      createdAt: new Date().toISOString(),
    };
    expect(goalSchema.parse(validGoal).title).toBe("Learn Rust");

    expect(() =>
      goalSchema.parse({ ...validGoal, progress: 150 }),
    ).toThrow();
  });

  it("validates skill schema", () => {
    const validSkill = {
      id: "s-1",
      name: "TypeScript",
      description: "Typed JS",
      level: 3,
      progress: 50,
      status: "learning",
    };
    expect(skillSchema.parse(validSkill).name).toBe("TypeScript");

    expect(() =>
      skillSchema.parse({ ...validSkill, progress: -10 }),
    ).toThrow();
  });

  it("validates quest schema", () => {
    const validQuest = {
      id: "q-1",
      title: "Complete Chapter 1",
      description: "",
      estimatedMinutes: 30,
      xpReward: 25,
      status: "todo",
    };
    expect(questSchema.parse(validQuest).title).toBe("Complete Chapter 1");

    expect(() =>
      questSchema.parse({ ...validQuest, xpReward: 0 }),
    ).toThrow();
  });

  it("validates xpEvent schema", () => {
    const validEvent = {
      id: "xp-1",
      profileId: "p-1",
      amount: 50,
      source: "quest",
      sourceId: "q-1",
      description: "Completed Chapter 1",
      createdAt: new Date().toISOString(),
    };
    expect(xpEventSchema.parse(validEvent).amount).toBe(50);

    expect(() =>
      xpEventSchema.parse({ ...validEvent, source: "invalid_source" }),
    ).toThrow();
  });
});

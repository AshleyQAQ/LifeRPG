import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { LifeRpgDatabase } from "./database";
import type { Profile, Quest, Skill } from "@/types/journey";

describe("LifeRpgDatabase", () => {
  let db: LifeRpgDatabase;

  beforeEach(() => {
    db = new LifeRpgDatabase(`test-db-${Math.random()}`);
  });

  afterEach(async () => {
    await db.delete();
  });

  it("declares separate entity tables and internal migration metadata", () => {
    expect(db.profiles).toBeDefined();
    expect(db.goals).toBeDefined();
    expect(db.skills).toBeDefined();
    expect(db.tasks).toBeDefined();
    expect(db.xpEvents).toBeDefined();
    expect(db.settings).toBeDefined();
    expect(db.metadata).toBeDefined();
  });

  it("performs CRUD operations on profiles", async () => {
    const profile: Profile = {
      id: "p-test-1",
      nickname: "Hero",
      currentRole: "undergraduate",
      field: "CS",
      weeklyTime: "10-15",
      level: 1,
      totalXp: 0,
      createdAt: new Date().toISOString(),
    };

    await db.profiles.add(profile);
    const fetched = await db.profiles.get("p-test-1");
    expect(fetched?.nickname).toBe("Hero");

    await db.profiles.update("p-test-1", { nickname: "Legend" });
    const updated = await db.profiles.get("p-test-1");
    expect(updated?.nickname).toBe("Legend");

    await db.profiles.delete("p-test-1");
    const deleted = await db.profiles.get("p-test-1");
    expect(deleted).toBeUndefined();
  });

  it("queries tasks by index and compound index", async () => {
    const task1: Quest = {
      id: "t-1",
      profileId: "p-1",
      title: "Task 1",
      description: "Description",
      estimatedMinutes: 20,
      xpReward: 15,
      status: "todo",
      createdAt: new Date().toISOString(),
    };
    const task2: Quest = {
      id: "t-2",
      profileId: "p-1",
      title: "Task 2",
      description: "Description",
      estimatedMinutes: 45,
      xpReward: 30,
      status: "completed",
      createdAt: new Date().toISOString(),
    };

    await db.tasks.bulkAdd([task1, task2]);

    const todoTasks = await db.tasks.where({ status: "todo" }).toArray();
    expect(todoTasks).toHaveLength(1);
    expect(todoTasks[0].id).toBe("t-1");

    const profileCompletedTasks = await db.tasks
      .where("[profileId+status]")
      .equals(["p-1", "completed"])
      .toArray();
    expect(profileCompletedTasks).toHaveLength(1);
    expect(profileCompletedTasks[0].id).toBe("t-2");
  });

  it("rolls back transactions on failure", async () => {
    const skill: Skill = {
      id: "s-1",
      name: "Algorithmic Thinking",
      description: "Problem solving",
      level: 2,
      progress: 40,
      status: "learning",
    };

    await expect(
      db.transaction("rw", [db.skills], async () => {
        await db.skills.add(skill);
        throw new Error("Simulated failure inside transaction");
      }),
    ).rejects.toThrow("Simulated failure inside transaction");

    const count = await db.skills.count();
    expect(count).toBe(0);
  });
});

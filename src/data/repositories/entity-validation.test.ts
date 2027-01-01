import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { LifeRpgDatabase } from "@/data/db/database";
import { GoalRepository } from "@/data/repositories/goal-repository";
import { ProfileRepository } from "@/data/repositories/profile-repository";
import { SkillRepository } from "@/data/repositories/skill-repository";
import { TaskRepository } from "@/data/repositories/task-repository";
import type { Goal, Profile, Quest, Skill } from "@/types/journey";

const createdAt = "2026-10-26T00:00:00.000Z";
const profile: Profile = {
  id: "validation-profile", nickname: "Mina", currentRole: "undergraduate",
  field: "Computer Science", weeklyTime: "5-10", level: 1, totalXp: 0, createdAt,
};
const goal: Goal = {
  id: "validation-goal", profileId: profile.id, title: "Learn programming",
  description: "Build a useful project", progress: 20, status: "active", isMain: true, createdAt,
};
const skill: Skill = {
  id: "validation-skill", profileId: profile.id, name: "TypeScript",
  description: "Typed programs", level: 1, progress: 20, status: "learning", createdAt,
};
const task: Quest = {
  id: "validation-task", profileId: profile.id, goalId: goal.id, skillId: skill.id,
  title: "Write a function", description: "Write and test a typed function",
  estimatedMinutes: 25, xpReward: 30, status: "todo", createdAt,
};

describe("Entity persistence validation", () => {
  let db: LifeRpgDatabase;
  let profiles: ProfileRepository;
  let goals: GoalRepository;
  let skills: SkillRepository;
  let tasks: TaskRepository;

  beforeEach(async () => {
    db = new LifeRpgDatabase(`entity-validation-${crypto.randomUUID()}`);
    profiles = new ProfileRepository(db);
    goals = new GoalRepository(db);
    skills = new SkillRepository(db);
    tasks = new TaskRepository(db);
    await db.profiles.add(profile);
    await db.goals.add(goal);
    await db.skills.add(skill);
    await db.tasks.add(task);
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    await db.delete();
  });

  it("rejects blank profile names without changing the stored profile", async () => {
    await expect(profiles.updateProfile(profile.id, { nickname: "  " })).rejects.toThrow();
    expect(await profiles.getProfile()).toEqual(profile);
  });

  it.each([-10, 0, Number.NaN, Number.POSITIVE_INFINITY, 0.5])(
    "rejects invalid XP amount %s before updating profile or ledger", async (amount) => {
      await expect(profiles.addXp({
        profileId: profile.id, amount, source: "manual", description: "Adjustment",
      })).rejects.toThrow();
      expect((await profiles.getProfile())?.totalXp).toBe(0);
      expect(await profiles.getXpEvents(profile.id)).toHaveLength(0);
    },
  );

  it("rejects primary key changes in every entity repository", async () => {
    await expect(profiles.updateProfile(profile.id, { id: "other" })).rejects.toThrow();
    await expect(goals.updateGoal(goal.id, { id: "other" })).rejects.toThrow();
    await expect(skills.updateSkill(skill.id, { id: "other" })).rejects.toThrow();
    await expect(tasks.updateTask(task.id, { id: "other" })).rejects.toThrow();
    expect(await db.profiles.count()).toBe(1);
    expect(await db.goals.count()).toBe(1);
    expect(await db.skills.count()).toBe(1);
    expect(await db.tasks.count()).toBe(1);
  });

  it("rejects invalid goal, skill, and task updates", async () => {
    await expect(goals.updateGoal(goal.id, { title: " " })).rejects.toThrow();
    await expect(skills.updateSkill(skill.id, { name: " " })).rejects.toThrow();
    await expect(tasks.updateTask(task.id, { xpReward: -20 })).rejects.toThrow();
    await expect(tasks.updateTask(task.id, {
      status: "invalid" as Quest["status"],
    })).rejects.toThrow();
    expect(await goals.getGoalById(goal.id)).toEqual(goal);
    expect(await skills.getSkillById(skill.id)).toEqual(skill);
    expect(await tasks.getTaskById(task.id)).toEqual(task);
  });

  it("rejects invalid new entities before they can demote an existing main goal", async () => {
    await expect(goals.addGoal({ ...goal, id: "invalid-goal", title: " " })).rejects.toThrow();
    await expect(skills.addSkill({ ...skill, id: "invalid-skill", level: -1 })).rejects.toThrow();
    await expect(tasks.addTask({ ...task, id: "invalid-task", estimatedMinutes: 0 })).rejects.toThrow();
    expect((await goals.getMainGoal(profile.id))?.id).toBe(goal.id);
    expect(await db.goals.count()).toBe(1);
    expect(await db.skills.count()).toBe(1);
    expect(await db.tasks.count()).toBe(1);
  });

  it("validates profiles, goals, skills, tasks, and XP events when reading corrupted rows", async () => {
    await db.profiles.update(profile.id, { totalXp: -1 });
    await db.goals.update(goal.id, { title: " " });
    await db.skills.update(skill.id, { level: 0 });
    await db.tasks.update(task.id, { xpReward: -1 });
    await db.xpEvents.add({
      id: "bad-xp", profileId: profile.id, amount: -1,
      source: "manual", description: "Bad record", createdAt,
    });
    await expect(profiles.getProfile()).rejects.toThrow();
    await expect(goals.getGoals(profile.id)).rejects.toThrow();
    await expect(skills.getSkills(profile.id)).rejects.toThrow();
    await expect(tasks.getTasks(profile.id)).rejects.toThrow();
    await expect(profiles.getXpEvents(profile.id)).rejects.toThrow();
  });

  it("rolls back task, profile, and linked progress when the XP ledger write fails", async () => {
    vi.spyOn(db.xpEvents, "add").mockRejectedValueOnce(new Error("Simulated quota failure"));
    await expect(tasks.completeTask(task.id)).rejects.toThrow("Simulated quota failure");
    expect(await tasks.getTaskById(task.id)).toEqual(task);
    expect(await profiles.getProfile()).toEqual(profile);
    expect(await skills.getSkillById(skill.id)).toEqual(skill);
    expect(await goals.getGoalById(goal.id)).toEqual(goal);
    expect(await profiles.getXpEvents(profile.id)).toHaveLength(0);
  });

  it("rolls back prior writes when a linked entity fails Zod validation", async () => {
    await db.goals.update(goal.id, { title: " " });
    await expect(tasks.completeTask(task.id)).rejects.toThrow();
    expect(await tasks.getTaskById(task.id)).toEqual(task);
    expect(await profiles.getProfile()).toEqual(profile);
    expect(await skills.getSkillById(skill.id)).toEqual(skill);
    expect(await profiles.getXpEvents(profile.id)).toHaveLength(0);
  });

  it("awards XP once for two concurrent completions", async () => {
    const results = await Promise.all([tasks.completeTask(task.id), tasks.completeTask(task.id)]);
    expect(results.map((result) => result.xpEarned).sort((a, b) => a - b)).toEqual([0, 30]);
    expect((await profiles.getProfile())?.totalXp).toBe(30);
    expect(await profiles.getXpEvents(profile.id)).toHaveLength(1);
    expect((await skills.getSkillById(skill.id))?.progress).toBe(35);
    expect((await goals.getGoalById(goal.id))?.progress).toBe(25);
  });

  it("preserves existing main goal when selecting a goal outside the profile", async () => {
    await expect(goals.setMainGoal(profile.id, "missing-goal")).rejects.toThrow();
    expect((await goals.getMainGoal(profile.id))?.id).toBe(goal.id);
  });
});

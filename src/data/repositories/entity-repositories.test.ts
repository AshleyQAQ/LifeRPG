import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { LifeRpgDatabase } from "@/data/db/database";
import { GoalRepository } from "./goal-repository";
import { ProfileRepository } from "./profile-repository";
import { SkillRepository } from "./skill-repository";
import { TaskRepository } from "./task-repository";
import type { Goal, Profile, Quest, Skill } from "@/types/journey";

describe("Entity Repositories", () => {
  let db: LifeRpgDatabase;
  let profileRepo: ProfileRepository;
  let goalRepo: GoalRepository;
  let skillRepo: SkillRepository;
  let taskRepo: TaskRepository;

  beforeEach(() => {
    db = new LifeRpgDatabase(`entities-test-db-${Math.random()}`);
    profileRepo = new ProfileRepository(db);
    goalRepo = new GoalRepository(db);
    skillRepo = new SkillRepository(db);
    taskRepo = new TaskRepository(db);
  });

  afterEach(async () => {
    await db.delete();
  });

  describe("ProfileRepository", () => {
    it("handles get, update and XP addition with level up", async () => {
      const profile: Profile = {
        id: "prof-1",
        nickname: "Ranger",
        currentRole: "undergraduate",
        field: "CS",
        weeklyTime: "10-15",
        level: 1,
        totalXp: 50,
        createdAt: new Date().toISOString(),
      };
      await db.profiles.add(profile);

      const fetched = await profileRepo.getProfile();
      expect(fetched?.nickname).toBe("Ranger");

      // Add 80 XP: 50 + 80 = 130 XP -> Level 2
      const result = await profileRepo.addXp({
        profileId: "prof-1",
        amount: 80,
        source: "quest",
        sourceId: "task-1",
        description: "Finished quest",
      });

      expect(result.newTotalXp).toBe(130);
      expect(result.newLevel).toBe(2);

      const events = await profileRepo.getXpEvents("prof-1");
      expect(events).toHaveLength(1);
      expect(events[0].amount).toBe(80);
      expect(events[0].description).toBe("Finished quest");
    });
  });

  describe("GoalRepository", () => {
    it("manages goals and updates progress with clamping and auto-complete", async () => {
      const goal: Goal = {
        id: "g-1",
        profileId: "prof-1",
        title: "Become ML Engineer",
        description: "AI path",
        progress: 80,
        status: "active",
        isMain: true,
        createdAt: new Date().toISOString(),
      };
      await goalRepo.addGoal(goal);

      const mainGoal = await goalRepo.getMainGoal("prof-1");
      expect(mainGoal?.title).toBe("Become ML Engineer");

      await goalRepo.updateGoalProgress("g-1", 100);
      const updated = await db.goals.get("g-1");
      expect(updated?.progress).toBe(100);
      expect(updated?.status).toBe("completed");
    });

    it("switches main goal and un-marks previous main goal", async () => {
      const g1: Goal = {
        id: "g-1",
        profileId: "prof-1",
        title: "Goal 1",
        description: "First",
        progress: 10,
        status: "active",
        isMain: true,
        createdAt: "2026-10-01T10:00:00.000Z",
      };
      const g2: Goal = {
        id: "g-2",
        profileId: "prof-1",
        title: "Goal 2",
        description: "Second",
        progress: 20,
        status: "active",
        isMain: false,
        createdAt: "2026-10-01T10:05:00.000Z",
      };
      await goalRepo.addGoal(g1);
      await goalRepo.addGoal(g2);

      await goalRepo.setMainGoal("prof-1", "g-2");

      const main = await goalRepo.getMainGoal("prof-1");
      expect(main?.id).toBe("g-2");

      const oldMain = await goalRepo.getGoalById("g-1");
      expect(oldMain?.isMain).toBe(false);
    });

    it("deletes a goal and promotes remaining goal if main was deleted", async () => {
      const g1: Goal = {
        id: "g-1",
        profileId: "prof-1",
        title: "Main Goal",
        description: "To be deleted",
        progress: 50,
        status: "active",
        isMain: true,
        createdAt: "2026-10-01T10:00:00.000Z",
      };
      const g2: Goal = {
        id: "g-2",
        profileId: "prof-1",
        title: "Side Goal",
        description: "Should be promoted",
        progress: 30,
        status: "active",
        isMain: false,
        createdAt: "2026-10-01T10:05:00.000Z",
      };
      await goalRepo.addGoal(g1);
      await goalRepo.addGoal(g2);

      await goalRepo.deleteGoal("g-1");

      const remaining = await goalRepo.getGoals("prof-1");
      expect(remaining).toHaveLength(1);
      expect(remaining[0].id).toBe("g-2");
      expect(remaining[0].isMain).toBe(true);
    });
  });

  describe("SkillRepository", () => {
    it("adds and updates skills", async () => {
      const skill: Skill = {
        id: "s-1",
        profileId: "prof-1",
        name: "Python",
        description: "Core language",
        level: 1,
        progress: 30,
        status: "learning",
      };
      await skillRepo.addSkill(skill);

      await skillRepo.updateSkillProgress("s-1", 100, 2);
      const updated = await db.skills.get("s-1");
      expect(updated?.level).toBe(2);
      expect(updated?.progress).toBe(100);
      expect(updated?.status).toBe("mastered");
    });

    it("retrieves skill by id and updates arbitrary fields", async () => {
      const skill: Skill = {
        id: "s-py",
        profileId: "prof-1",
        name: "Python",
        description: "Core",
        level: 3,
        progress: 40,
        status: "learning",
        category: "Programming",
      };
      await skillRepo.addSkill(skill);

      const found = await skillRepo.getSkillById("s-py");
      expect(found).not.toBeNull();
      expect(found?.name).toBe("Python");
      expect(found?.category).toBe("Programming");

      await skillRepo.updateSkill("s-py", {
        progress: 100,
        description: "Advanced Python",
      });

      const updated = await skillRepo.getSkillById("s-py");
      expect(updated?.progress).toBe(100);
      expect(updated?.status).toBe("mastered");
      expect(updated?.description).toBe("Advanced Python");
    });

    it("levels up skill and updates status", async () => {
      const skill: Skill = {
        id: "s-stat",
        profileId: "prof-1",
        name: "Statistics",
        description: "Math",
        level: 4,
        progress: 80,
        status: "learning",
      };
      await skillRepo.addSkill(skill);

      const { newLevel } = await skillRepo.levelUpSkill("s-stat");
      expect(newLevel).toBe(5);

      const updated = await skillRepo.getSkillById("s-stat");
      expect(updated?.level).toBe(5);
      expect(updated?.status).toBe("mastered");
    });

    it("deletes skill and unlinks children without deleting them", async () => {
      const parent: Skill = {
        id: "s-parent",
        profileId: "prof-1",
        name: "Data Science",
        description: "Parent pillar",
        level: 2,
        progress: 50,
        status: "learning",
      };
      const child: Skill = {
        id: "s-child",
        profileId: "prof-1",
        name: "Pandas",
        description: "Sub-skill",
        level: 1,
        progress: 20,
        status: "learning",
        parentSkillId: "s-parent",
      };
      await skillRepo.addSkill(parent);
      await skillRepo.addSkill(child);

      await skillRepo.deleteSkill("s-parent");

      const deletedParent = await skillRepo.getSkillById("s-parent");
      expect(deletedParent).toBeNull();

      const orphanedChild = await skillRepo.getSkillById("s-child");
      expect(orphanedChild).not.toBeNull();
      expect(orphanedChild?.parentSkillId).toBeUndefined();
    });
  });

  describe("TaskRepository", () => {
    it("completes a task and awards XP to the profile automatically", async () => {
      const profile: Profile = {
        id: "prof-1",
        nickname: "Ranger",
        currentRole: "undergraduate",
        field: "CS",
        weeklyTime: "10-15",
        level: 1,
        totalXp: 80,
        createdAt: new Date().toISOString(),
      };
      await db.profiles.add(profile);

      const task: Quest = {
        id: "t-1",
        profileId: "prof-1",
        title: "Learn SQL JOIN",
        description: "Inner and outer joins",
        estimatedMinutes: 25,
        xpReward: 30,
        status: "todo",
      };
      await taskRepo.addTask(task);

      const result = await taskRepo.completeTask("t-1");
      expect(result.xpEarned).toBe(30);
      expect(result.newTotalXp).toBe(110);
      expect(result.newLevel).toBe(2);

      const updatedTask = await db.tasks.get("t-1");
      expect(updatedTask?.status).toBe("completed");
      expect(updatedTask?.completedAt).toBeDefined();

      const events = await profileRepo.getXpEvents("prof-1");
      expect(events).toHaveLength(1);
      expect(events[0].amount).toBe(30);
    });

    it("cascades progress to linked skill and goal upon task completion", async () => {
      const profile: Profile = {
        id: "prof-1",
        nickname: "Ranger",
        currentRole: "undergraduate",
        field: "CS",
        weeklyTime: "10-15",
        level: 1,
        totalXp: 0,
        createdAt: new Date().toISOString(),
      };
      await db.profiles.add(profile);

      const goal: Goal = {
        id: "g-ml",
        profileId: "prof-1",
        title: "Master ML",
        description: "Path",
        progress: 20,
        status: "active",
        createdAt: new Date().toISOString(),
      };
      await goalRepo.addGoal(goal);

      const skill: Skill = {
        id: "s-py",
        profileId: "prof-1",
        name: "Python",
        description: "Coding",
        level: 1,
        progress: 30,
        status: "learning",
      };
      await skillRepo.addSkill(skill);

      const task: Quest = {
        id: "t-cascade",
        profileId: "prof-1",
        goalId: "g-ml",
        skillId: "s-py",
        title: "Write Python scripts",
        description: "Practice",
        estimatedMinutes: 30,
        xpReward: 25,
        status: "todo",
      };
      await taskRepo.addTask(task);

      await taskRepo.completeTask("t-cascade");

      const updatedSkill = await db.skills.get("s-py");
      expect(updatedSkill?.progress).toBe(45); // 30 + 15

      const updatedGoal = await db.goals.get("g-ml");
      expect(updatedGoal?.progress).toBe(25); // 20 + 5
    });

    it("supports task CRUD and status changes", async () => {
      const task: Quest = {
        id: "t-crud",
        profileId: "prof-1",
        title: "Read paper",
        description: "Attention is all you need",
        estimatedMinutes: 45,
        xpReward: 40,
        status: "todo",
      };
      await taskRepo.addTask(task);

      const fetched = await taskRepo.getTaskById("t-crud");
      expect(fetched?.title).toBe("Read paper");

      await taskRepo.updateTask("t-crud", { estimatedMinutes: 60 });
      const updated = await taskRepo.getTaskById("t-crud");
      expect(updated?.estimatedMinutes).toBe(60);

      await taskRepo.updateTaskStatus("t-crud", "in_progress");
      const inProg = await taskRepo.getTaskById("t-crud");
      expect(inProg?.status).toBe("in_progress");

      await taskRepo.deleteTask("t-crud");
      const deleted = await taskRepo.getTaskById("t-crud");
      expect(deleted).toBeNull();
    });
  });
});

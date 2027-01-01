import { getDatabase, type LifeRpgDatabase } from "@/data/db/database";
import { notifyJourneyChanged } from "@/data/repositories/indexed-db-journey-repository";
import { calculateLevelFromXp } from "@/data/repositories/profile-repository";
import {
  goalSchema,
  profileSchema,
  questSchema,
  skillSchema,
  xpEventSchema,
} from "@/lib/validation/schemas";
import type { Quest } from "@/types/journey";

export class TaskRepository {
  private customDb?: LifeRpgDatabase;

  constructor(db?: LifeRpgDatabase) {
    this.customDb = db;
  }

  get db(): LifeRpgDatabase {
    return this.customDb ?? getDatabase();
  }

  async getTasks(profileId: string): Promise<Quest[]> {
    const tasks = await this.db.tasks.where("profileId").equals(profileId).toArray();
    return tasks.map((task) => questSchema.parse(task));
  }

  async getTaskById(id: string): Promise<Quest | null> {
    const task = await this.db.tasks.get(id);
    return task ? questSchema.parse(task) : null;
  }

  async addTask(task: Quest): Promise<void> {
    const now = new Date().toISOString();
    await this.db.tasks.add(questSchema.parse({
      ...task,
      createdAt: task.createdAt || now,
      updatedAt: task.updatedAt || now,
    }));
    notifyJourneyChanged();
  }

  async updateTask(id: string, updates: Partial<Quest>): Promise<void> {
    if (updates.id !== undefined && updates.id !== id) {
      throw new Error("Task IDs cannot be changed.");
    }
    const now = new Date().toISOString();
    await this.db.transaction("rw", this.db.tasks, async () => {
      const stored = await this.db.tasks.get(id);
      if (!stored) throw new Error(`Task not found: ${id}`);
      await this.db.tasks.put(questSchema.parse({
        ...questSchema.parse(stored),
        ...updates,
        updatedAt: now,
      }));
    });
    notifyJourneyChanged();
  }

  async updateTaskStatus(id: string, status: Quest["status"]): Promise<void> {
    const now = new Date().toISOString();
    const updates: Partial<Quest> = {
      status,
      updatedAt: now,
    };
    if (status === "completed") {
      updates.completedAt = now;
    }

    await this.updateTask(id, updates);
  }

  async deleteTask(id: string): Promise<void> {
    await this.db.tasks.delete(id);
    notifyJourneyChanged();
  }

  async completeTask(
    taskId: string,
  ): Promise<{ task: Quest; xpEarned: number; newLevel: number; newTotalXp: number }> {
    const now = new Date().toISOString();
    const result = await this.db.transaction(
      "rw",
      [this.db.tasks, this.db.profiles, this.db.xpEvents, this.db.skills, this.db.goals],
      async () => {
        const storedTask = await this.db.tasks.get(taskId);
        if (!storedTask) throw new Error(`Task not found: ${taskId}`);
        const task = questSchema.parse(storedTask);
        const storedProfile = task.profileId
          ? await this.db.profiles.get(task.profileId)
          : await this.db.profiles.toCollection().first();
        const profile = storedProfile ? profileSchema.parse(storedProfile) : null;

        // Read the completion state inside the write transaction so concurrent
        // completions cannot both award XP for the same task.
        if (task.status === "completed") {
          return {
            task,
            xpEarned: 0,
            newLevel: profile?.level ?? 1,
            newTotalXp: profile?.totalXp ?? 0,
          };
        }
        if (task.profileId && !profile) {
          throw new Error(`Profile not found for ID: ${task.profileId}`);
        }

        const completedTask = questSchema.parse({
          ...task,
          status: "completed",
          completedAt: now,
          updatedAt: now,
        });
        await this.db.tasks.put(completedTask);

        const newTotalXp = profile ? profile.totalXp + task.xpReward : 0;
        const newLevel = profile ? calculateLevelFromXp(newTotalXp) : 1;
        if (profile) {
          await this.db.profiles.put(profileSchema.parse({
            ...profile,
            totalXp: newTotalXp,
            level: newLevel,
            updatedAt: now,
          }));
          await this.db.xpEvents.add(xpEventSchema.parse({
            id: crypto.randomUUID(),
            profileId: profile.id,
            amount: task.xpReward,
            source: "quest",
            sourceId: task.id,
            description: `Completed quest: ${task.title}`,
            createdAt: now,
          }));
        }

        if (task.skillId) {
          const storedSkill = await this.db.skills.get(task.skillId);
          if (storedSkill) {
            const skill = skillSchema.parse(storedSkill);
            if (profile && skill.profileId && skill.profileId !== profile.id) {
              throw new Error("Linked skill belongs to another profile.");
            }
            const progress = Math.min(100, skill.progress + 15);
            await this.db.skills.put(skillSchema.parse({
              ...skill,
              progress,
              status: progress >= 100 ? "mastered" : skill.status,
              updatedAt: now,
            }));
          }
        }

        if (task.goalId) {
          const storedGoal = await this.db.goals.get(task.goalId);
          if (storedGoal) {
            const goal = goalSchema.parse(storedGoal);
            if (profile && goal.profileId && goal.profileId !== profile.id) {
              throw new Error("Linked goal belongs to another profile.");
            }
            const progress = Math.min(100, goal.progress + 5);
            await this.db.goals.put(goalSchema.parse({
              ...goal,
              progress,
              status: progress >= 100 ? "completed" : goal.status,
              updatedAt: now,
            }));
          }
        }

        return { task: completedTask, xpEarned: profile ? task.xpReward : 0, newLevel, newTotalXp };
      },
    );
    notifyJourneyChanged();
    return result;
  }
}

export const taskRepository = new TaskRepository();
export const questRepository = taskRepository;

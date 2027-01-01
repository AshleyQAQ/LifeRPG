import { getDatabase, type LifeRpgDatabase } from "@/data/db/database";
import { notifyJourneyChanged } from "@/data/repositories/indexed-db-journey-repository";
import { goalSchema } from "@/lib/validation/schemas";
import type { Goal } from "@/types/journey";

export class GoalRepository {
  private customDb?: LifeRpgDatabase;

  constructor(db?: LifeRpgDatabase) {
    this.customDb = db;
  }

  get db(): LifeRpgDatabase {
    return this.customDb ?? getDatabase();
  }

  async getMainGoal(profileId: string): Promise<Goal | null> {
    const goals = (await this.db.goals.where("profileId").equals(profileId).toArray())
      .map((goal) => goalSchema.parse(goal));
    return goals.find((g) => g.isMain) ?? goals[0] ?? null;
  }

  async getGoals(profileId: string): Promise<Goal[]> {
    const goals = await this.db.goals.where("profileId").equals(profileId).reverse().sortBy("createdAt");
    return goals.map((goal) => goalSchema.parse(goal));
  }

  async getGoalById(id: string): Promise<Goal | null> {
    const goal = await this.db.goals.get(id);
    return goal ? goalSchema.parse(goal) : null;
  }

  async addGoal(goal: Goal): Promise<void> {
    const now = new Date().toISOString();
    const validated = goalSchema.parse({
      ...goal,
      createdAt: goal.createdAt || now,
      updatedAt: goal.updatedAt || now,
    });
    await this.db.transaction("rw", [this.db.goals], async () => {
      if (validated.isMain && validated.profileId) {
        const existingGoals = await this.db.goals.where("profileId").equals(validated.profileId).toArray();
        for (const stored of existingGoals) {
          const g = goalSchema.parse(stored);
          if (g.isMain) {
            await this.db.goals.put(goalSchema.parse({ ...g, isMain: false, updatedAt: now }));
          }
        }
      }
      await this.db.goals.add(validated);
    });
    notifyJourneyChanged();
  }

  async updateGoal(id: string, updates: Partial<Goal>): Promise<void> {
    if (updates.id !== undefined && updates.id !== id) {
      throw new Error("Goal IDs cannot be changed.");
    }
    const now = new Date().toISOString();
    await this.db.transaction("rw", [this.db.goals], async () => {
      const stored = await this.db.goals.get(id);
      if (!stored) {
        throw new Error(`Goal not found: ${id}`);
      }
      const existing = goalSchema.parse(stored);
      const patch = { ...updates };

      if (typeof patch.progress === "number") {
        if (!Number.isFinite(patch.progress)) throw new Error("Goal progress must be finite.");
        patch.progress = Math.max(0, Math.min(100, Math.round(patch.progress)));
        if (patch.progress >= 100 && !patch.status) patch.status = "completed";
      }
      const validated = goalSchema.parse({ ...existing, ...patch, updatedAt: now });

      if (validated.isMain && existing.profileId) {
        const goals = await this.db.goals.where("profileId").equals(existing.profileId).toArray();
        for (const goal of goals) {
          const g = goalSchema.parse(goal);
          if (g.id !== id && g.isMain) {
            await this.db.goals.put(goalSchema.parse({ ...g, isMain: false, updatedAt: now }));
          }
        }
      }

      await this.db.goals.put(validated);
    });
    notifyJourneyChanged();
  }

  async updateGoalProgress(id: string, progress: number): Promise<void> {
    if (!Number.isFinite(progress)) throw new Error("Goal progress must be finite.");
    const clamped = Math.max(0, Math.min(100, Math.round(progress)));
    await this.updateGoal(id, {
      progress: clamped,
      status: clamped >= 100 ? "completed" : "active",
      updatedAt: new Date().toISOString(),
    });
  }

  async setMainGoal(profileId: string, goalId: string): Promise<void> {
    const now = new Date().toISOString();
    await this.db.transaction("rw", [this.db.goals], async () => {
      const goals = (await this.db.goals.where("profileId").equals(profileId).toArray())
        .map((goal) => goalSchema.parse(goal));
      if (!goals.some((goal) => goal.id === goalId)) {
        throw new Error(`Goal not found for profile: ${goalId}`);
      }
      for (const g of goals) {
        await this.db.goals.put(goalSchema.parse({
          ...g,
          isMain: g.id === goalId,
          updatedAt: now,
        }));
      }
    });
    notifyJourneyChanged();
  }

  async deleteGoal(id: string): Promise<void> {
    const now = new Date().toISOString();
    await this.db.transaction("rw", [this.db.goals], async () => {
      const stored = await this.db.goals.get(id);
      if (!stored) return;
      const goal = goalSchema.parse(stored);

      await this.db.goals.delete(id);

      // If the deleted goal was the main goal, promote another active goal
      if (goal.isMain && goal.profileId) {
        const remaining = (await this.db.goals.where("profileId").equals(goal.profileId).toArray())
          .map((remainingGoal) => goalSchema.parse(remainingGoal));
        const nextActive = remaining.find((g) => g.status === "active") ?? remaining[0];
        if (nextActive) {
          await this.db.goals.put(goalSchema.parse({ ...nextActive, isMain: true, updatedAt: now }));
        }
      }
    });
    notifyJourneyChanged();
  }
}

export const goalRepository = new GoalRepository();


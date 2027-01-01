import { getDatabase, type LifeRpgDatabase } from "@/data/db/database";
import { notifyJourneyChanged } from "@/data/repositories/indexed-db-journey-repository";
import { skillSchema } from "@/lib/validation/schemas";
import type { Skill } from "@/types/journey";

export class SkillRepository {
  private customDb?: LifeRpgDatabase;

  constructor(db?: LifeRpgDatabase) {
    this.customDb = db;
  }

  get db(): LifeRpgDatabase {
    return this.customDb ?? getDatabase();
  }

  async getSkills(profileId: string): Promise<Skill[]> {
    const skills = await this.db.skills
      .where("profileId")
      .equals(profileId)
      .sortBy("order");
    return skills.map((skill) => skillSchema.parse(skill));
  }

  async getSkillById(id: string): Promise<Skill | null> {
    const skill = await this.db.skills.get(id);
    return skill ? skillSchema.parse(skill) : null;
  }

  async addSkill(skill: Skill): Promise<void> {
    const now = new Date().toISOString();
    await this.db.skills.add(skillSchema.parse({
      ...skill,
      createdAt: skill.createdAt || now,
      updatedAt: skill.updatedAt || now,
    }));
    notifyJourneyChanged();
  }

  async updateSkill(id: string, updates: Partial<Skill>): Promise<void> {
    if (updates.id !== undefined && updates.id !== id) {
      throw new Error("Skill IDs cannot be changed.");
    }
    const now = new Date().toISOString();
    const patch = { ...updates };
    if (typeof patch.progress === "number") {
      if (!Number.isFinite(patch.progress)) throw new Error("Skill progress must be finite.");
      patch.progress = Math.max(0, Math.min(100, Math.round(patch.progress)));
      if (patch.progress >= 100 && !patch.status) {
        patch.status = "mastered";
      }
    }
    await this.db.transaction("rw", this.db.skills, async () => {
      const stored = await this.db.skills.get(id);
      if (!stored) throw new Error(`Skill not found: ${id}`);
      await this.db.skills.put(skillSchema.parse({
        ...skillSchema.parse(stored),
        ...patch,
        updatedAt: now,
      }));
    });
    notifyJourneyChanged();
  }

  async updateSkillProgress(
    id: string,
    progress: number,
    level?: number,
  ): Promise<void> {
    if (!Number.isFinite(progress)) throw new Error("Skill progress must be finite.");
    const clampedProgress = Math.max(0, Math.min(100, Math.round(progress)));
    const updates: Partial<Skill> = {
      progress: clampedProgress,
      updatedAt: new Date().toISOString(),
    };

    if (level !== undefined) {
      updates.level = level;
    }

    if (clampedProgress >= 100) {
      updates.status = "mastered";
    }

    await this.updateSkill(id, updates);
  }

  async levelUpSkill(id: string): Promise<{ newLevel: number }> {
    const newLevel = await this.db.transaction("rw", this.db.skills, async () => {
      const stored = await this.db.skills.get(id);
      if (!stored) throw new Error(`Skill not found: ${id}`);
      const skill = skillSchema.parse(stored);
      const level = skill.level + 1;
      await this.db.skills.put(skillSchema.parse({
        ...skill,
        level,
        status: level >= 5 ? "mastered" : "learning",
        updatedAt: new Date().toISOString(),
      }));
      return level;
    });
    notifyJourneyChanged();
    return { newLevel };
  }

  async deleteSkill(id: string): Promise<void> {
    await this.db.transaction("rw", [this.db.skills], async () => {
      // Find child skills and unlink them
      const children = await this.db.skills.where("parentSkillId").equals(id).toArray();
      for (const child of children) {
        await this.db.skills.put(skillSchema.parse({
          ...skillSchema.parse(child),
          parentSkillId: undefined,
          updatedAt: new Date().toISOString(),
        }));
      }
      await this.db.skills.delete(id);
    });
    notifyJourneyChanged();
  }
}

export const skillRepository = new SkillRepository();

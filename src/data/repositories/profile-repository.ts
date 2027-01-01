import { getDatabase, type LifeRpgDatabase } from "@/data/db/database";
import { notifyJourneyChanged } from "@/data/repositories/indexed-db-journey-repository";
import { profileSchema, xpEventSchema } from "@/lib/validation/schemas";
import type { Profile, XpEvent, XpEventSource } from "@/types/journey";

export function calculateLevelFromXp(totalXp: number): number {
  if (totalXp <= 0) return 1;
  return Math.floor(totalXp / 100) + 1;
}

export interface AddXpParams {
  profileId: string;
  amount: number;
  source: XpEventSource;
  sourceId?: string;
  description: string;
}

export class ProfileRepository {
  private customDb?: LifeRpgDatabase;

  constructor(db?: LifeRpgDatabase) {
    this.customDb = db;
  }

  get db(): LifeRpgDatabase {
    return this.customDb ?? getDatabase();
  }

  async getProfile(): Promise<Profile | null> {
    const profile = await this.db.profiles.toCollection().first();
    return profile ? profileSchema.parse(profile) : null;
  }

  async updateProfile(id: string, updates: Partial<Profile>): Promise<void> {
    if (updates.id !== undefined && updates.id !== id) {
      throw new Error("Profile IDs cannot be changed.");
    }
    await this.db.transaction("rw", this.db.profiles, async () => {
      const existing = await this.db.profiles.get(id);
      if (!existing) throw new Error(`Profile not found for ID: ${id}`);
      const profile = profileSchema.parse({
        ...profileSchema.parse(existing),
        ...updates,
        updatedAt: new Date().toISOString(),
      });
      await this.db.profiles.put(profile);
    });
    notifyJourneyChanged();
  }

  async addXp(params: AddXpParams): Promise<{ newLevel: number; newTotalXp: number }> {
    const now = new Date().toISOString();
    let updatedLevel = 1;
    let updatedTotalXp = 0;

    await this.db.transaction("rw", [this.db.profiles, this.db.xpEvents], async () => {
      const storedProfile = await this.db.profiles.get(params.profileId);
      if (!storedProfile) {
        throw new Error(`Profile not found for ID: ${params.profileId}`);
      }
      const profile = profileSchema.parse(storedProfile);

      const newTotalXp = profile.totalXp + params.amount;
      const newLevel = calculateLevelFromXp(newTotalXp);

      const updatedProfile = profileSchema.parse({
        ...profile,
        totalXp: newTotalXp,
        level: newLevel,
        updatedAt: now,
      });

      const xpEvent = xpEventSchema.parse({
        id: crypto.randomUUID(),
        profileId: params.profileId,
        amount: params.amount,
        source: params.source,
        sourceId: params.sourceId,
        description: params.description,
        createdAt: now,
      });

      await this.db.profiles.put(updatedProfile);
      await this.db.xpEvents.add(xpEvent);

      updatedLevel = newLevel;
      updatedTotalXp = newTotalXp;
    });

    notifyJourneyChanged();
    return { newLevel: updatedLevel, newTotalXp: updatedTotalXp };
  }

  async getXpEvents(profileId: string): Promise<XpEvent[]> {
    const events = await this.db.xpEvents.where("profileId").equals(profileId).reverse().sortBy("createdAt");
    return events.map((event) => xpEventSchema.parse(event));
  }
}

export const profileRepository = new ProfileRepository();

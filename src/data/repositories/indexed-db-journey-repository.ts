import Dexie, { type ObservabilitySet } from "dexie";

import {
  getDatabase,
  openDatabaseWithRecovery,
  type LifeRpgDatabase,
} from "@/data/db/database";
import type { JourneyRepository } from "@/data/journey-repository";
import { normalizeJourney } from "@/data/db/journey-records";
import { JOURNEY_STORAGE_KEY } from "@/data/local-storage-journey-repository";
import {
  markLegacyMigrationHandled,
  migrateLocalStorageToIndexedDb,
} from "@/data/migration/local-storage-migration";
import { validateJourneyData } from "@/lib/validation/schemas";
import type { JourneyData } from "@/types/journey";

export const JOURNEY_CHANGED_EVENT = "liferpg:journey-changed";

export function notifyJourneyChanged(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(JOURNEY_CHANGED_EVENT));
  }
}

export class IndexedDbJourneyRepository implements JourneyRepository {
  private customDb?: LifeRpgDatabase;

  constructor(db?: LifeRpgDatabase) {
    this.customDb = db;
  }

  get db(): LifeRpgDatabase {
    return this.customDb ?? getDatabase();
  }

  async load(): Promise<JourneyData | null> {
    if (typeof window === "undefined") {
      return null;
    }

    await openDatabaseWithRecovery(this.db);
    const migration = await this.db.profiles.count() === 0
      ? await migrateLocalStorageToIndexedDb(this.db)
      : null;
    if (migration?.reason === "invalid-json" || migration?.reason === "schema-mismatch") {
      throw new Error("Your legacy journey could not be validated. The original local data has been retained.");
    }
    if (migration?.reason === "storage-unavailable") {
      throw new Error("Legacy browser storage is unavailable. Retry before creating a new journey.");
    }

    return this.db.transaction(
      "r",
      [this.db.profiles, this.db.goals, this.db.skills, this.db.tasks],
      async () => {
        const profile = await this.db.profiles.toCollection().first();
        if (!profile) return null;
        const goals = await this.db.goals
          .where("profileId")
          .equals(profile.id)
          .toArray();

        const mainGoal = goals.find((g) => g.isMain) ?? goals[0];
        if (!mainGoal) {
          throw new Error("Your saved profile is missing its main goal. Restore a backup to continue.");
        }

        const skills = await this.db.skills
          .where("profileId")
          .equals(profile.id)
          .sortBy("order");

        const tasks = await this.db.tasks
          .where("profileId")
          .equals(profile.id)
          .toArray();

        const journey: JourneyData = {
          version: 1,
          profile,
          mainGoal,
          skills,
          tasks,
          createdAt: profile.createdAt,
        };

        return validateJourneyData(journey);
      },
    );
  }

  async save(journey: JourneyData): Promise<void> {
    const validated = normalizeJourney(journey);
    await openDatabaseWithRecovery(this.db);
    await this.db.transaction(
      "rw",
      [this.db.profiles, this.db.goals, this.db.skills, this.db.tasks, this.db.metadata],
      async () => {
        // Never take over another profile's records through an id collision.
        const existingGoal = await this.db.goals.get(validated.mainGoal.id);
        if (existingGoal?.profileId && existingGoal.profileId !== validated.profile.id) {
          throw new Error("Goal belongs to a different profile.");
        }
        for (const table of [this.db.skills, this.db.tasks]) {
          const records = table.name === "skills" ? validated.skills : validated.tasks;
          const existing = await table.bulkGet(records.map((record) => record.id));
          if (existing.some((record) => record?.profileId && record.profileId !== validated.profile.id)) {
            throw new Error("Journey contains records owned by a different profile.");
          }
        }
        await this.db.profiles.put(validated.profile);
        // JourneyData contains only the main goal, not a full goals snapshot.
        // Preserve side goals and explicit skill/task goal relationships.
        await this.db.goals.where("profileId").equals(validated.profile.id).modify({ isMain: false });
        await this.db.goals.put(validated.mainGoal);

        await this.db.skills.where("profileId").equals(validated.profile.id).delete();
        if (validated.skills.length > 0) {
          await this.db.skills.bulkPut(validated.skills);
        }

        await this.db.tasks.where("profileId").equals(validated.profile.id).delete();
        if (validated.tasks.length > 0) {
          await this.db.tasks.bulkPut(validated.tasks);
        }
        await markLegacyMigrationHandled(this.db, "saved");
      },
    );

    notifyJourneyChanged();
  }

  async clear(): Promise<void> {
    await openDatabaseWithRecovery(this.db);
    await this.db.transaction(
      "rw",
      [
        this.db.profiles, this.db.goals, this.db.skills, this.db.tasks,
        this.db.xpEvents, this.db.settings, this.db.metadata,
      ],
      async () => {
        await Promise.all([
          this.db.profiles.clear(), this.db.goals.clear(), this.db.skills.clear(),
          this.db.tasks.clear(), this.db.xpEvents.clear(), this.db.settings.clear(),
        ]);
        await markLegacyMigrationHandled(this.db, "reset");
      },
    );
    // Commit the tombstone before cleanup, so even inaccessible localStorage
    // cannot re-import a previously cleared profile on the next visit.
    try {
      window.localStorage.removeItem(JOURNEY_STORAGE_KEY);
    } catch {
      // The durable migration receipt already prevents resurrection.
    }

    notifyJourneyChanged();
  }
}

export const indexedDbJourneyRepository = new IndexedDbJourneyRepository();

export function subscribeToJourneyChanges(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") {
    return () => undefined;
  }

  const handler = () => onStoreChange();
  const handleMutation = (parts: ObservabilitySet) => {
    const prefix = `idb://${getDatabase().name}/`;
    if (Object.keys(parts).some((part) => part.startsWith(prefix))) handler();
  };

  window.addEventListener(JOURNEY_CHANGED_EVENT, handler);
  Dexie.on("storagemutated", handleMutation);

  return () => {
    window.removeEventListener(JOURNEY_CHANGED_EVENT, handler);
    Dexie.on.storagemutated.unsubscribe(handleMutation);
  };
}

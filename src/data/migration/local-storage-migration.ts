import { type LifeRpgDatabase } from "@/data/db/database";
import { normalizeJourney } from "@/data/db/journey-records";
import { JOURNEY_STORAGE_KEY } from "@/data/local-storage-journey-repository";
import { safeParseJourneyData } from "@/lib/validation/schemas";
import type { JourneyData } from "@/types/journey";

export const LEGACY_MIGRATION_KEY = "migration.v1";

export interface MigrationResult {
  success: boolean;
  migrated: boolean;
  reason?: "no-window" | "no-data" | "invalid-json" | "schema-mismatch" | "db-not-empty" | "already-migrated" | "storage-unavailable";
  journey?: JourneyData;
}

export async function migrateLocalStorageToIndexedDb(
  db: LifeRpgDatabase,
  storageKey: string = JOURNEY_STORAGE_KEY,
): Promise<MigrationResult> {
  if (typeof window === "undefined") {
    return { success: false, migrated: false, reason: "no-window" };
  }

  // Check the durable receipt before touching localStorage. A failed cleanup,
  // another tab, or a subsequent reset must not resurrect the old snapshot.
  if (await db.metadata.get(LEGACY_MIGRATION_KEY)) {
    return { success: true, migrated: false, reason: "already-migrated" };
  }

  let raw: string | null;
  try {
    raw = window.localStorage.getItem(storageKey);
  } catch {
    return { success: false, migrated: false, reason: "storage-unavailable" };
  }
  if (!raw) {
    return { success: false, migrated: false, reason: "no-data" };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { success: false, migrated: false, reason: "invalid-json" };
  }

  const parseResult = safeParseJourneyData(parsed);
  if (!parseResult.success) {
    return { success: false, migrated: false, reason: "schema-mismatch" };
  }

  const journey = normalizeJourney(parseResult.data);
  const result = await db.transaction(
    "rw",
    [db.profiles, db.goals, db.skills, db.tasks, db.xpEvents, db.settings, db.metadata],
    async (): Promise<MigrationResult> => {
      if (await db.metadata.get(LEGACY_MIGRATION_KEY)) {
        return { success: true, migrated: false, reason: "already-migrated" };
      }
      const counts = await Promise.all([
        db.profiles.count(), db.goals.count(), db.skills.count(),
        db.tasks.count(), db.xpEvents.count(),
      ]);
      if (counts.some((count) => count > 0)) {
        return { success: false, migrated: false, reason: "db-not-empty" };
      }
      // Honor receipts issued by the first IndexedDB implementation as well.
      if (await db.settings.get(LEGACY_MIGRATION_KEY)) {
        await markLegacyMigrationHandled(db, "previous-migration");
        return { success: true, migrated: false, reason: "already-migrated" };
      }
      await db.profiles.add(journey.profile);
      await db.goals.add(journey.mainGoal);
      await db.skills.bulkAdd(journey.skills);
      await db.tasks.bulkAdd(journey.tasks);
      await markLegacyMigrationHandled(db, "migrated");
      return { success: true, migrated: true, journey };
    },
  );

  if (!result.migrated) return result;

  // Archive localStorage original data safely
  try {
    window.localStorage.setItem(`${storageKey}.backup`, raw);
    // Do not remove a snapshot another tab changed while the transaction ran.
    if (window.localStorage.getItem(storageKey) === raw) {
      window.localStorage.removeItem(storageKey);
    }
  } catch {
    // If storage removal fails, do not abort
  }

  return result;
}

/** Call within the same transaction as a successful save/reset/restore. */
export async function markLegacyMigrationHandled(
  db: LifeRpgDatabase,
  reason: string,
): Promise<void> {
  const timestamp = new Date().toISOString();
  await db.metadata.put({
    key: LEGACY_MIGRATION_KEY,
    value: { completedAt: timestamp, reason },
    updatedAt: timestamp,
  });
}

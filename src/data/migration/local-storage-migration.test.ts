import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { LifeRpgDatabase } from "@/data/db/database";
import { JOURNEY_STORAGE_KEY } from "@/data/local-storage-journey-repository";
import { migrateLocalStorageToIndexedDb } from "./local-storage-migration";
import { makeJourneyFixture } from "@/test/fixtures";

describe("migrateLocalStorageToIndexedDb", () => {
  let db: LifeRpgDatabase;

  beforeEach(() => {
    window.localStorage.clear();
    db = new LifeRpgDatabase(`migration-test-db-${Math.random()}`);
  });

  afterEach(async () => {
    window.localStorage.clear();
    await db.delete();
  });

  it("migrates valid localStorage journey data to IndexedDB", async () => {
    const fixture = makeJourneyFixture();
    window.localStorage.setItem(JOURNEY_STORAGE_KEY, JSON.stringify(fixture));

    const result = await migrateLocalStorageToIndexedDb(db);

    expect(result.success).toBe(true);
    expect(result.migrated).toBe(true);
    expect(result.journey?.profile.nickname).toBe("Mina");

    const profile = await db.profiles.get(fixture.profile.id);
    expect(profile?.nickname).toBe("Mina");

    const goals = await db.goals.where({ profileId: fixture.profile.id }).toArray();
    expect(goals).toHaveLength(1);
    expect(goals[0].isMain).toBe(true);

    const skills = await db.skills.where({ profileId: fixture.profile.id }).toArray();
    expect(skills).toHaveLength(4);

    const tasks = await db.tasks.where({ profileId: fixture.profile.id }).toArray();
    expect(tasks).toHaveLength(3);

    // Verify localStorage cleanup and backup
    expect(window.localStorage.getItem(JOURNEY_STORAGE_KEY)).toBeNull();
    expect(window.localStorage.getItem(`${JOURNEY_STORAGE_KEY}.backup`)).toBeTruthy();
  });

  it("handles absent localStorage data gracefully", async () => {
    const result = await migrateLocalStorageToIndexedDb(db);
    expect(result.success).toBe(false);
    expect(result.migrated).toBe(false);
    expect(result.reason).toBe("no-data");
  });

  it("handles corrupted JSON gracefully", async () => {
    window.localStorage.setItem(JOURNEY_STORAGE_KEY, "{ broken json ... ");
    const result = await migrateLocalStorageToIndexedDb(db);
    expect(result.success).toBe(false);
    expect(result.migrated).toBe(false);
    expect(result.reason).toBe("invalid-json");
  });

  it("handles schema mismatch gracefully", async () => {
    window.localStorage.setItem(
      JOURNEY_STORAGE_KEY,
      JSON.stringify({ version: 99, invalid: true }),
    );
    const result = await migrateLocalStorageToIndexedDb(db);
    expect(result.success).toBe(false);
    expect(result.migrated).toBe(false);
    expect(result.reason).toBe("schema-mismatch");
  });

  it("does not overwrite if DB already has a profile", async () => {
    await db.profiles.add(makeJourneyFixture().profile);
    window.localStorage.setItem(JOURNEY_STORAGE_KEY, JSON.stringify(makeJourneyFixture()));

    const result = await migrateLocalStorageToIndexedDb(db);
    expect(result.success).toBe(false);
    expect(result.migrated).toBe(false);
    expect(result.reason).toBe("db-not-empty");
  });
});

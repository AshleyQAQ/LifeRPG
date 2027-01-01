import Dexie from "dexie";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { LifeRpgDatabase, openDatabaseWithRecovery } from "@/data/db/database";
import { DATABASE_SCHEMA_VERSION, schemaV1 } from "@/data/db/schema";
import { JOURNEY_STORAGE_KEY } from "@/data/local-storage-journey-repository";
import { LEGACY_MIGRATION_KEY, migrateLocalStorageToIndexedDb } from "@/data/migration/local-storage-migration";
import { IndexedDbJourneyRepository, JOURNEY_CHANGED_EVENT } from "@/data/repositories/indexed-db-journey-repository";
import { BackupService } from "@/domain/backup/backup-service";
import { createJourneyFromOnboarding } from "@/domain/onboarding/create-journey";
import { completeDraft, makeJourneyFixture } from "@/test/fixtures";

describe("Versioned local persistence safety", () => {
  let db: LifeRpgDatabase;
  let repository: IndexedDbJourneyRepository;

  beforeEach(() => {
    window.localStorage.clear();
    db = new LifeRpgDatabase(`persistence-safety-${crypto.randomUUID()}`);
    repository = new IndexedDbJourneyRepository(db);
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    await db.delete();
    window.localStorage.clear();
  });

  it("upgrades a released v1 database in place without losing progress, XP or settings", async () => {
    const fixture = makeJourneyFixture();
    const legacy = new Dexie(db.name);
    legacy.version(1).stores(schemaV1);
    await legacy.table("profiles").add({ ...fixture.profile, totalXp: 320, level: 4 });
    const { profileId: _profileId, ...goal } = fixture.mainGoal;
    void _profileId;
    await legacy.table("goals").add(goal);
    const { profileId: _owner, goalId: _goal, ...skill } = fixture.skills[0];
    void _owner;
    void _goal;
    await legacy.table("skills").add(skill);
    await legacy.table("xpEvents").add({
      id: "old-event", profileId: fixture.profile.id, amount: 320,
      source: "manual", description: "Earlier progress", createdAt: fixture.createdAt,
    });
    await legacy.table("settings").put({ key: "appearance", value: "dark", updatedAt: fixture.createdAt });
    legacy.close();

    await db.open();
    expect(db.verno).toBe(DATABASE_SCHEMA_VERSION);
    expect((await db.profiles.get(fixture.profile.id))?.totalXp).toBe(320);
    expect((await db.skills.get(skill.id))?.profileId).toBe(fixture.profile.id);
    expect((await db.skills.get(skill.id))?.goalId).toBe(goal.id);
    expect(await db.xpEvents.count()).toBe(1);
    expect((await db.settings.get("appearance"))?.value).toBe("dark");
    expect(db.tasks.schema.indexes.some((index) => index.name === "[goalId+status]")).toBe(true);
  });

  it("does not delete a database when opening fails", async () => {
    const failure = Object.assign(new Error("Cannot upgrade"), { name: "UpgradeError" });
    vi.spyOn(db, "open").mockRejectedValue(failure);
    const deleteDatabase = vi.spyOn(Dexie, "delete");
    const deleteInstance = vi.spyOn(db, "delete");
    await expect(openDatabaseWithRecovery(db)).rejects.toBe(failure);
    expect(deleteDatabase).not.toHaveBeenCalled();
    expect(deleteInstance).not.toHaveBeenCalled();
  });

  it("persists onboarding only through the injected IndexedDB adapter", async () => {
    await createJourneyFromOnboarding(completeDraft, repository);
    expect((await repository.load())?.profile.nickname).toBe("Mina");
    expect(window.localStorage.getItem(JOURNEY_STORAGE_KEY)).toBeNull();
  });

  it("propagates transaction failure and rolls back every journey table", async () => {
    const listener = vi.fn();
    window.addEventListener(JOURNEY_CHANGED_EVENT, listener);
    const fail = () => { throw new Error("Storage quota reached"); };
    db.tasks.hook("creating", fail);
    try {
      await expect(repository.save(makeJourneyFixture())).rejects.toThrow("Storage quota reached");
      expect(await db.profiles.count()).toBe(0);
      expect(await db.goals.count()).toBe(0);
      expect(await db.skills.count()).toBe(0);
      expect(await db.metadata.count()).toBe(0);
      expect(listener).not.toHaveBeenCalled();
      expect(window.localStorage.getItem(JOURNEY_STORAGE_KEY)).toBeNull();
    } finally {
      db.tasks.hook("creating").unsubscribe(fail);
      window.removeEventListener(JOURNEY_CHANGED_EVENT, listener);
    }
  });

  it("preserves side goals and their links on an aggregate journey save", async () => {
    const fixture = makeJourneyFixture();
    await repository.save(fixture);
    const sideGoal = { ...fixture.mainGoal, id: "side-goal", title: "Side project", isMain: false };
    await db.goals.add(sideGoal);
    const updated = {
      ...fixture,
      skills: fixture.skills.map((skill) => ({ ...skill, goalId: sideGoal.id })),
      tasks: fixture.tasks.map((task) => ({ ...task, goalId: sideGoal.id })),
    };
    await repository.save(updated);
    expect(await db.goals.count()).toBe(2);
    expect((await db.skills.get(fixture.skills[0].id))?.goalId).toBe(sideGoal.id);
    expect((await db.tasks.get(fixture.tasks[0].id))?.goalId).toBe(sideGoal.id);
  });

  it("rejects corrupted IndexedDB records rather than returning stale localStorage", async () => {
    const fixture = makeJourneyFixture();
    await repository.save(fixture);
    window.localStorage.setItem(JOURNEY_STORAGE_KEY, JSON.stringify(fixture));
    await db.profiles.update(fixture.profile.id, { totalXp: -12 });
    await expect(repository.load()).rejects.toThrow();
    expect((await db.profiles.get(fixture.profile.id))?.totalXp).toBe(-12);
  });

  it("does not touch an archived legacy key during normal saves", async () => {
    const archived = "preserved recovery data";
    window.localStorage.setItem(`${JOURNEY_STORAGE_KEY}.backup`, archived);
    await repository.save(makeJourneyFixture());
    expect(window.localStorage.getItem(`${JOURNEY_STORAGE_KEY}.backup`)).toBe(archived);
  });

  it("reports invalid legacy data without treating the user as a new profile", async () => {
    window.localStorage.setItem(JOURNEY_STORAGE_KEY, "{corrupt");
    await expect(repository.load()).rejects.toThrow("legacy journey");
    expect(window.localStorage.getItem(JOURNEY_STORAGE_KEY)).toBe("{corrupt");
    expect(await db.profiles.count()).toBe(0);
  });

  it("reports unavailable legacy storage and permits retry without losing the source", async () => {
    const fixture = makeJourneyFixture();
    window.localStorage.setItem(JOURNEY_STORAGE_KEY, JSON.stringify(fixture));
    const getItem = vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("Storage permission denied");
    });
    await expect(repository.load()).rejects.toThrow("storage is unavailable");
    expect(await db.metadata.count()).toBe(0);
    getItem.mockRestore();
    expect((await repository.load())?.profile.nickname).toBe("Mina");
  });

  it("rolls back a failed migration and keeps the source intact for retry", async () => {
    const raw = JSON.stringify(makeJourneyFixture());
    window.localStorage.setItem(JOURNEY_STORAGE_KEY, raw);
    const fail = () => { throw new Error("Migration write failed"); };
    db.tasks.hook("creating", fail);
    await expect(migrateLocalStorageToIndexedDb(db)).rejects.toThrow("Migration write failed");
    expect(await db.profiles.count()).toBe(0);
    expect(await db.skills.count()).toBe(0);
    expect(await db.metadata.get(LEGACY_MIGRATION_KEY)).toBeUndefined();
    expect(window.localStorage.getItem(JOURNEY_STORAGE_KEY)).toBe(raw);
    db.tasks.hook("creating").unsubscribe(fail);
    expect((await migrateLocalStorageToIndexedDb(db)).migrated).toBe(true);
  });

  it("imports a Phase 2 snapshot with missing foreign keys", async () => {
    const fixture = makeJourneyFixture();
    const { profileId: _profileId, ...mainGoal } = fixture.mainGoal;
    void _profileId;
    const skills = fixture.skills.map(({ profileId: _p, goalId: _g, ...skill }) => {
      void _p; void _g; return skill;
    });
    const tasks = fixture.tasks.map(({ profileId: _p, goalId: _g, ...task }) => {
      void _p; void _g; return task;
    });
    window.localStorage.setItem(JOURNEY_STORAGE_KEY, JSON.stringify({ ...fixture, mainGoal, skills, tasks }));
    const loaded = await repository.load();
    expect(loaded?.skills.every((skill) => skill.profileId === fixture.profile.id)).toBe(true);
    expect(loaded?.tasks.every((task) => task.goalId === mainGoal.id)).toBe(true);
  });

  it("serializes concurrent migrations across two database connections", async () => {
    window.localStorage.setItem(JOURNEY_STORAGE_KEY, JSON.stringify(makeJourneyFixture()));
    const other = new LifeRpgDatabase(db.name);
    try {
      const results = await Promise.all([
        migrateLocalStorageToIndexedDb(db),
        migrateLocalStorageToIndexedDb(other),
      ]);
      expect(results.filter((result) => result.migrated)).toHaveLength(1);
      expect(await db.profiles.count()).toBe(1);
      expect(await db.tasks.count()).toBe(3);
    } finally {
      other.close();
    }
  });

  it("checks all entity tables before importing, even when no profile exists", async () => {
    const fixture = makeJourneyFixture();
    await db.tasks.add(fixture.tasks[0]);
    window.localStorage.setItem(JOURNEY_STORAGE_KEY, JSON.stringify(fixture));
    const result = await migrateLocalStorageToIndexedDb(db);
    expect(result.reason).toBe("db-not-empty");
    expect(await db.profiles.count()).toBe(0);
    expect(await db.tasks.count()).toBe(1);
    expect(window.localStorage.getItem(JOURNEY_STORAGE_KEY)).toBeTruthy();
  });

  it("does not import a previously handled source again after reset", async () => {
    const raw = JSON.stringify(makeJourneyFixture());
    window.localStorage.setItem(JOURNEY_STORAGE_KEY, raw);
    await migrateLocalStorageToIndexedDb(db);
    await repository.clear();
    window.localStorage.setItem(JOURNEY_STORAGE_KEY, raw);
    expect((await migrateLocalStorageToIndexedDb(db)).reason).toBe("already-migrated");
    expect(await repository.load()).toBeNull();
  });

  it("retains the migration receipt if localStorage archival is unavailable", async () => {
    const raw = JSON.stringify(makeJourneyFixture());
    window.localStorage.setItem(JOURNEY_STORAGE_KEY, raw);
    const setItem = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("localStorage full");
    });
    expect((await migrateLocalStorageToIndexedDb(db)).migrated).toBe(true);
    expect(window.localStorage.getItem(JOURNEY_STORAGE_KEY)).toBe(raw);
    setItem.mockRestore();
    expect((await migrateLocalStorageToIndexedDb(db)).reason).toBe("already-migrated");
  });

  it("keeps unrelated localStorage keys on a user-requested data reset", async () => {
    window.localStorage.setItem("another-app", "keep");
    await repository.save(makeJourneyFixture());
    await new BackupService(db).clearAllUserData();
    expect(window.localStorage.getItem("another-app")).toBe("keep");
    expect(await repository.load()).toBeNull();
  });
});

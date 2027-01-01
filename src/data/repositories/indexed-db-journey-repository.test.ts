import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { LifeRpgDatabase } from "@/data/db/database";
import { JOURNEY_STORAGE_KEY } from "@/data/local-storage-journey-repository";
import {
  IndexedDbJourneyRepository,
  JOURNEY_CHANGED_EVENT,
} from "./indexed-db-journey-repository";
import { makeJourneyFixture } from "@/test/fixtures";

describe("IndexedDbJourneyRepository", () => {
  let db: LifeRpgDatabase;
  let repository: IndexedDbJourneyRepository;

  beforeEach(() => {
    window.localStorage.clear();
    db = new LifeRpgDatabase(`repo-test-db-${Math.random()}`);
    repository = new IndexedDbJourneyRepository(db);
  });

  afterEach(async () => {
    window.localStorage.clear();
    await db.delete();
  });

  it("returns null when no journey exists", async () => {
    const journey = await repository.load();
    expect(journey).toBeNull();
  });

  it("saves and loads a complete journey", async () => {
    const fixture = makeJourneyFixture();
    await repository.save(fixture);

    const loaded = await repository.load();
    expect(loaded).not.toBeNull();
    expect(loaded?.profile.nickname).toBe(fixture.profile.nickname);
    expect(loaded?.mainGoal.title).toBe(fixture.mainGoal.title);
    expect(loaded?.skills).toHaveLength(fixture.skills.length);
    expect(loaded?.tasks).toHaveLength(fixture.tasks.length);
  });

  it("dispatches change events on save and clear", async () => {
    const listener = vi.fn();
    window.addEventListener(JOURNEY_CHANGED_EVENT, listener);

    const fixture = makeJourneyFixture();
    await repository.save(fixture);
    expect(listener).toHaveBeenCalledTimes(1);

    await repository.clear();
    expect(listener).toHaveBeenCalledTimes(2);

    const loaded = await repository.load();
    expect(loaded).toBeNull();

    window.removeEventListener(JOURNEY_CHANGED_EVENT, listener);
  });

  it("automatically migrates from localStorage on first load", async () => {
    const fixture = makeJourneyFixture();
    window.localStorage.setItem(JOURNEY_STORAGE_KEY, JSON.stringify(fixture));

    const loaded = await repository.load();
    expect(loaded).not.toBeNull();
    expect(loaded?.profile.nickname).toBe("Mina");

    // Check that data is now in IndexedDB
    const profileInDb = await db.profiles.get(fixture.profile.id);
    expect(profileInDb?.nickname).toBe("Mina");
  });

  it("updates existing journey cleanly on repeated saves", async () => {
    const fixture = makeJourneyFixture();
    await repository.save(fixture);

    const updatedFixture = {
      ...fixture,
      profile: { ...fixture.profile, nickname: "Updated Mina" },
      tasks: fixture.tasks.slice(0, 2),
    };
    await repository.save(updatedFixture);

    const loaded = await repository.load();
    expect(loaded?.profile.nickname).toBe("Updated Mina");
    expect(loaded?.tasks).toHaveLength(2);

    const taskCountInDb = await db.tasks.count();
    expect(taskCountInDb).toBe(2);
  });
});

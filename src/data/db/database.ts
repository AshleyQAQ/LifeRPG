import Dexie, { type DexieOptions, type Table } from "dexie";

import { schemaV1, schemaV2 } from "@/data/db/schema";

import type {
  AppSetting,
  Goal,
  Profile,
  Quest,
  Skill,
  XpEvent,
} from "@/types/journey";

export const DATABASE_NAME = "liferpg-db-v2";

export class LifeRpgDatabase extends Dexie {
  profiles!: Table<Profile, string>;
  goals!: Table<Goal, string>;
  skills!: Table<Skill, string>;
  tasks!: Table<Quest, string>;
  xpEvents!: Table<XpEvent, string>;
  settings!: Table<AppSetting, string>;
  metadata!: Table<AppSetting, string>;

  constructor(dbName: string = DATABASE_NAME, options?: DexieOptions) {
    super(dbName, options);

    this.version(1).stores(schemaV1);
    this.version(2).stores(schemaV2).upgrade(async (transaction) => {
      const profiles = await transaction.table<Profile>("profiles").toArray();
      // The old guest app stored one profile. Only fill missing ownership when
      // there is an unambiguous owner; never overwrite an existing relationship.
      if (profiles.length !== 1) return;
      const profile = profiles[0];
      const goals = await transaction.table<Goal>("goals").toArray();
      const main = goals.find((goal) => goal.isMain) ?? goals[0];
      await transaction.table<Goal>("goals").toCollection().modify((goal) => {
        goal.profileId ??= profile.id;
      });
      await transaction.table<Skill>("skills").toCollection().modify((skill) => {
        skill.profileId ??= profile.id;
        skill.goalId ??= main?.id;
      });
      await transaction.table<Quest>("tasks").toCollection().modify((task) => {
        task.profileId ??= profile.id;
        task.goalId ??= main?.id;
      });
    });
  }
}

let dbInstance: LifeRpgDatabase | null = null;

export function getDatabase(dbName?: string, options?: DexieOptions): LifeRpgDatabase {
  if (dbName && dbName !== DATABASE_NAME) {
    return new LifeRpgDatabase(dbName, options);
  }
  if (!dbInstance) {
    dbInstance = new LifeRpgDatabase(DATABASE_NAME, options);
  }
  return dbInstance;
}

export function resetDatabaseInstance(): void {
  if (dbInstance) {
    try {
      dbInstance.close();
    } catch {
      // Ignore close error
    }
    dbInstance = null;
  }
}

export async function openDatabaseWithRecovery(db: LifeRpgDatabase): Promise<void> {
  if (db.isOpen()) return;
  // Keep this exported name for compatibility. Opening/upgrading failures must
  // propagate: deleting a database is never an automatic recovery strategy.
  await db.open();
}

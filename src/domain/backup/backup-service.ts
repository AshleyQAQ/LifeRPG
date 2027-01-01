import { getDatabase, type LifeRpgDatabase } from "@/data/db/database";
import { notifyJourneyChanged } from "@/data/repositories/indexed-db-journey-repository";
import { JOURNEY_STORAGE_KEY } from "@/data/local-storage-journey-repository";
import { markLegacyMigrationHandled } from "@/data/migration/local-storage-migration";
import { getDemoTasksWithCompletions, getDemoXpEvents } from "@/hooks/use-reports";
import { demoJourney } from "@/lib/demo-journey";
import { safeParseBackupData, safeParseJourneyData, validateBackupData } from "@/lib/validation/schemas";
import type { Goal, LifeRpgBackup, Quest, Skill, XpEvent } from "@/types/journey";

export const BACKUP_APP_VERSION = "0.1.0";

export class BackupService {
  private dbInstance?: LifeRpgDatabase;

  constructor(db?: LifeRpgDatabase) {
    this.dbInstance = db;
  }

  get db(): LifeRpgDatabase {
    return this.dbInstance ?? getDatabase();
  }

  async exportDatabaseToBackup(): Promise<LifeRpgBackup> {
    const [profiles, goals, skills, tasks, xpEvents, settings] =
      await this.db.transaction("r", [
        this.db.profiles, this.db.goals, this.db.skills,
        this.db.tasks, this.db.xpEvents, this.db.settings,
      ], () => Promise.all([
        this.db.profiles.toArray(),
        this.db.goals.toArray(),
        this.db.skills.toArray(),
        this.db.tasks.toArray(),
        this.db.xpEvents.toArray(),
        this.db.settings.toArray(),
      ]));

    const profile = profiles[0];
    if (!profile) {
      throw new Error("No active adventurer profile found to export.");
    }

    const sanitizedSettings = settings.map((s) => {
      if (s.key === "ai-provider-config" && typeof s.value === "object" && s.value !== null) {
        return {
          ...s,
          value: {
            ...(s.value as Record<string, unknown>),
            apiKey: "",
          },
        };
      }
      return s;
    });

    const backup: LifeRpgBackup = {
      format: "liferpg-backup",
      version: 1,
      exportedAt: new Date().toISOString(),
      appVersion: BACKUP_APP_VERSION,
      data: {
        profile,
        goals,
        skills,
        tasks,
        xpEvents,
        settings: sanitizedSettings,
      },
      stats: {
        totalGoals: goals.length,
        totalSkills: skills.length,
        totalTasks: tasks.length,
        totalXpEvents: xpEvents.length,
      },
    };

    return validateBackupData(backup);
  }

  getDemoBackup(): LifeRpgBackup {
    const demoXpEvents = getDemoXpEvents();
    const demoTasks = getDemoTasksWithCompletions();

    return {
      format: "liferpg-backup",
      version: 1,
      exportedAt: new Date().toISOString(),
      appVersion: BACKUP_APP_VERSION,
      data: {
        profile: demoJourney.profile,
        goals: [demoJourney.mainGoal],
        skills: demoJourney.skills,
        tasks: demoTasks,
        xpEvents: demoXpEvents,
      },
      stats: {
        totalGoals: 1,
        totalSkills: demoJourney.skills.length,
        totalTasks: demoTasks.length,
        totalXpEvents: demoXpEvents.length,
      },
    };
  }

  parseAndValidateBackup(rawText: string):
    | { success: true; backup: LifeRpgBackup }
    | { success: false; error: string } {
    let parsed: unknown;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      return { success: false, error: "Invalid file format: Not a valid JSON document." };
    }

    if (!parsed || typeof parsed !== "object") {
      return { success: false, error: "Invalid backup content: Expected a JSON object." };
    }

    // Try standard LifeRpgBackup format
    const backupParse = safeParseBackupData(parsed);
    if (backupParse.success) {
      return { success: true, backup: backupParse.data };
    }

    // Try legacy / minimal JourneyData format
    const journeyParse = safeParseJourneyData(parsed);
    if (journeyParse.success) {
      const journey = journeyParse.data;
      const normalizedBackup: LifeRpgBackup = {
        format: "liferpg-backup",
        version: 1,
        exportedAt: new Date().toISOString(),
        appVersion: BACKUP_APP_VERSION,
        data: {
          profile: journey.profile,
          goals: [journey.mainGoal],
          skills: journey.skills,
          tasks: journey.tasks,
          xpEvents: [],
        },
        stats: {
          totalGoals: 1,
          totalSkills: journey.skills.length,
          totalTasks: journey.tasks.length,
          totalXpEvents: 0,
        },
      };
      return { success: true, backup: normalizedBackup };
    }

    // Format specific error message from Zod issues
    const firstIssue = backupParse.error.issues[0];
    const path = firstIssue.path.length > 0 ? ` at path "${firstIssue.path.join(".")}"` : "";
    return {
      success: false,
      error: `Validation failed${path}: ${firstIssue.message}`,
    };
  }

  async restoreDatabaseFromBackup(backup: LifeRpgBackup): Promise<void> {
    const validated = validateBackupData(backup);

    await this.db.transaction(
      "rw",
      [
        this.db.profiles,
        this.db.goals,
        this.db.skills,
        this.db.tasks,
        this.db.xpEvents,
        this.db.settings,
        this.db.metadata,
      ],
      async () => {
        // Clear all existing data
        await Promise.all([
          this.db.profiles.clear(),
          this.db.goals.clear(),
          this.db.skills.clear(),
          this.db.tasks.clear(),
          this.db.xpEvents.clear(),
          this.db.settings.clear(),
        ]);

        // Bulk insert imported data with normalized profileId
        const targetProfileId = validated.data.profile.id;
        await this.db.profiles.add(validated.data.profile);

        if (validated.data.goals.length > 0) {
          const goalsWithProfile = validated.data.goals.map((g: Goal) => ({
            ...g,
            profileId: g.profileId ?? targetProfileId,
          }));
          await this.db.goals.bulkAdd(goalsWithProfile);
        }
        if (validated.data.skills.length > 0) {
          const skillsWithProfile = validated.data.skills.map((s: Skill) => ({
            ...s,
            profileId: s.profileId ?? targetProfileId,
          }));
          await this.db.skills.bulkAdd(skillsWithProfile);
        }
        if (validated.data.tasks.length > 0) {
          const tasksWithProfile = validated.data.tasks.map((t: Quest) => ({
            ...t,
            profileId: t.profileId ?? targetProfileId,
          }));
          await this.db.tasks.bulkAdd(tasksWithProfile);
        }
        if (validated.data.xpEvents.length > 0) {
          const eventsWithProfile = validated.data.xpEvents.map((e: XpEvent) => ({
            ...e,
            profileId: e.profileId ?? targetProfileId,
          }));
          await this.db.xpEvents.bulkAdd(eventsWithProfile);
        }
        if (validated.data.settings && validated.data.settings.length > 0) {
          await this.db.settings.bulkAdd(validated.data.settings);
        }
        await markLegacyMigrationHandled(this.db, "restored");
      },
    );

    notifyJourneyChanged();
  }

  async clearAllUserData(): Promise<void> {
    await this.db.transaction(
      "rw",
      [
        this.db.profiles,
        this.db.goals,
        this.db.skills,
        this.db.tasks,
        this.db.xpEvents,
        this.db.settings,
        this.db.metadata,
      ],
      async () => {
        await Promise.all([
          this.db.profiles.clear(),
          this.db.goals.clear(),
          this.db.skills.clear(),
          this.db.tasks.clear(),
          this.db.xpEvents.clear(),
          this.db.settings.clear(),
        ]);
        await markLegacyMigrationHandled(this.db, "reset");
      },
    );

    if (typeof window !== "undefined") {
      try {
        // Only remove LifeRPG legacy data, never unrelated same-origin keys.
        window.localStorage.removeItem(JOURNEY_STORAGE_KEY);
        window.localStorage.removeItem(`${JOURNEY_STORAGE_KEY}.backup`);
        window.localStorage.removeItem("liferpg:journey");
      } catch {
        // Ignored
      }
    }

    notifyJourneyChanged();
  }

  downloadBackupAsFile(backup: LifeRpgBackup, customFilename?: string): void {
    if (typeof window === "undefined") return;

    const dateStr = new Date().toISOString().split("T")[0];
    const filename = customFilename || `liferpg-backup-${dateStr}.json`;
    const jsonStr = JSON.stringify(backup, null, 2);
    const blob = new Blob([jsonStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
}

export const backupService = new BackupService();

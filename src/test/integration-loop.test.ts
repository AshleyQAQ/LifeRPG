import { beforeEach, describe, expect, it } from "vitest";

import { LifeRpgDatabase } from "@/data/db/database";
import { IndexedDbJourneyRepository } from "@/data/repositories/indexed-db-journey-repository";
import { ProfileRepository } from "@/data/repositories/profile-repository";
import { SkillRepository } from "@/data/repositories/skill-repository";
import { GoalRepository } from "@/data/repositories/goal-repository";
import { TaskRepository } from "@/data/repositories/task-repository";
import { aiService, getDefaultAiConfig } from "@/domain/ai/ai-service";
import { BackupService } from "@/domain/backup/backup-service";
import { buildJourneyFromOnboarding } from "@/domain/onboarding/create-journey";
import { computeReportSummary } from "@/domain/reports/report-calculator";
import { completeDraft } from "@/test/fixtures";
import type { Quest } from "@/types/journey";

describe("LifeRPG Full Lifecycle Integration Loop", () => {
  let db: LifeRpgDatabase;
  let journeyRepo: IndexedDbJourneyRepository;
  let profileRepo: ProfileRepository;
  let skillRepo: SkillRepository;
  let goalRepo: GoalRepository;
  let taskRepo: TaskRepository;
  let backupService: BackupService;

  beforeEach(async () => {
    db = new LifeRpgDatabase(`test-lifecycle-db-${Date.now()}-${Math.random()}`);
    journeyRepo = new IndexedDbJourneyRepository(db);
    profileRepo = new ProfileRepository(db);
    skillRepo = new SkillRepository(db);
    goalRepo = new GoalRepository(db);
    taskRepo = new TaskRepository(db);
    backupService = new BackupService(db);
  });

  it("completes full user lifecycle: onboarding -> quest execution -> skill/goal cascade -> AI debrief -> backup & restore", async () => {
    // 1. Onboarding Phase: build journey from draft and save to IndexedDB
    const initialJourney = buildJourneyFromOnboarding(completeDraft);
    await journeyRepo.save(initialJourney);

    const loaded = await journeyRepo.load();
    expect(loaded).not.toBeNull();
    expect(loaded?.profile.nickname).toBe("Mina");
    expect(loaded?.profile.level).toBe(1);
    expect(loaded?.skills.length).toBeGreaterThan(0);
    expect(loaded?.tasks.length).toBeGreaterThan(0);

    // 2. Quest execution Phase: complete first quest and verify cascade
    const firstTask = loaded!.tasks[0];
    const initialProfile = await profileRepo.getProfile();
    const initialSkill = firstTask.skillId ? await skillRepo.getSkillById(firstTask.skillId) : null;
    const initialGoal = firstTask.goalId ? await goalRepo.getGoalById(firstTask.goalId) : null;

    // Simulate task completion with cascade
    await taskRepo.updateTask(firstTask.id, {
      status: "completed",
      completedAt: new Date().toISOString(),
    });

    const xpResult = await profileRepo.addXp({
      profileId: initialProfile!.id,
      amount: firstTask.xpReward,
      source: "quest",
      sourceId: firstTask.id,
      description: `Completed quest: ${firstTask.title}`,
    });

    expect(xpResult.newTotalXp).toBe(firstTask.xpReward);

    if (initialSkill) {
      await skillRepo.updateSkillProgress(initialSkill.id, Math.min(100, initialSkill.progress + 15));
      const updatedSkill = await skillRepo.getSkillById(initialSkill.id);
      expect(updatedSkill?.progress).toBe(Math.min(100, initialSkill.progress + 15));
    }

    if (initialGoal) {
      await goalRepo.updateGoalProgress(initialGoal.id, Math.min(100, initialGoal.progress + 5));
      const updatedGoal = await goalRepo.getGoalById(initialGoal.id);
      expect(updatedGoal?.progress).toBe(Math.min(100, initialGoal.progress + 5));
    }

    // 3. AI Service Phase: request tactical daily quests
    const currentSkills = await skillRepo.getSkills(initialProfile!.id);
    const currentGoals = await goalRepo.getGoals(initialProfile!.id);
    const aiConfig = getDefaultAiConfig("mock");

    const questSuggestions = await aiService.suggestDailyQuests(
      {
        currentLevel: xpResult.newLevel,
        activeGoals: currentGoals,
        skills: currentSkills,
        recentTasks: [firstTask],
      },
      aiConfig,
    );

    expect(questSuggestions.quests.length).toBe(3);
    expect(questSuggestions.coachTip.length).toBeGreaterThan(10);

    // 4. Reports & Debrief Phase: compute analytics summary
    const allXpEvents = await profileRepo.getXpEvents(initialProfile!.id);
    const allTasks: Quest[] = await db.tasks.toArray();

    const reportSummary = computeReportSummary({
      profile: await profileRepo.getProfile(),
      goals: currentGoals,
      skills: currentSkills,
      tasks: allTasks,
      xpEvents: allXpEvents,
      period: "this_week",
    });

    expect(reportSummary.totalXpPeriod).toBe(firstTask.xpReward);
    expect(reportSummary.completedQuestsPeriod).toBe(1);

    // 5. Settings / Backup Phase: export database, sanitize keys, and restore into fresh DB
    // First save an AI config with an API key
    await db.settings.put({
      key: "ai-provider-config",
      value: {
        providerId: "openai",
        apiKey: "sk-super-secret-key",
        model: "gpt-4o-mini",
        enabled: true,
      },
      updatedAt: new Date().toISOString(),
    });

    const exportedBackup = await backupService.exportDatabaseToBackup();
    expect(exportedBackup.format).toBe("liferpg-backup");
    expect(exportedBackup.data.profile.nickname).toBe("Mina");

    // Verify secret stripping
    const exportedAiConfig = exportedBackup.data.settings?.find(
      (s) => s.key === "ai-provider-config",
    );
    expect((exportedAiConfig?.value as { apiKey: string })?.apiKey).toBe("");

    // Restore into a brand-new secondary database
    const freshDb = new LifeRpgDatabase(`test-restore-db-${Date.now()}-${Math.random()}`);
    const freshBackupService = new BackupService(freshDb);

    await freshBackupService.restoreDatabaseFromBackup(exportedBackup);

    const restoredProfiles = await freshDb.profiles.toArray();
    const restoredTasks = await freshDb.tasks.toArray();
    const restoredSkills = await freshDb.skills.toArray();

    expect(restoredProfiles.length).toBe(1);
    expect(restoredProfiles[0].nickname).toBe("Mina");
    expect(restoredTasks.length).toBe(allTasks.length);
    expect(restoredSkills.length).toBe(currentSkills.length);
  });
});

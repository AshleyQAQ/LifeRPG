import { defaultAvatarConfig } from "@/components/avatar/avatar-types";
import type { JourneyRepository } from "@/data/journey-repository";
import { indexedDbJourneyRepository } from "@/data/repositories/indexed-db-journey-repository";
import { getJourneyTemplate } from "@/lib/templates/journey-templates";
import type { JourneyData, OnboardingDraft, SkillLevel } from "@/types/journey";

const skillProgress: Record<SkillLevel, number> = {
  beginner: 20,
  intermediate: 50,
  advanced: 80,
};

const skillStartingLevel: Record<SkillLevel, number> = {
  beginner: 1,
  intermediate: 3,
  advanced: 5,
};

export interface JourneyCreationOptions {
  now?: () => Date;
  createId?: () => string;
}

export function buildJourneyFromOnboarding(
  draft: OnboardingDraft,
  options: JourneyCreationOptions = {},
): JourneyData {
  if (!draft.goalTemplateId || !draft.currentRole || !draft.weeklyTime) {
    throw new Error("Onboarding is incomplete.");
  }

  const template = getJourneyTemplate(draft.goalTemplateId);
  const now = (options.now ?? (() => new Date()))().toISOString();
  const createId = options.createId ?? (() => crypto.randomUUID());
  const goalTitle =
    draft.goalTemplateId === "custom"
      ? draft.customGoal.trim()
      : template.title;

  if (!goalTitle || !draft.nickname.trim() || !draft.field.trim()) {
    throw new Error("Onboarding is incomplete.");
  }

  const profileId = createId();
  const goalId = createId();

  return {
    version: 1,
    profile: {
      id: profileId,
      nickname: draft.nickname.trim(),
      currentRole: draft.currentRole,
      field: draft.field.trim(),
      weeklyTime: draft.weeklyTime,
      level: 1,
      totalXp: 0,
      avatar: draft.avatar ?? defaultAvatarConfig,
      createdAt: now,
    },
    mainGoal: {
      id: goalId,
      profileId,
      title: goalTitle,
      description: template.description,
      progress: 0,
      status: "active",
      isMain: true,
      createdAt: now,
    },
    skills: template.recommendedSkills.map((skill, index) => {
      const level = draft.skillLevels[skill.name] ?? "beginner";
      return {
        id: createId(),
        profileId,
        goalId,
        name: skill.name,
        description: skill.description,
        level: skillStartingLevel[level],
        progress: skillProgress[level],
        status: level === "advanced" ? "learning" : "available",
        order: index,
      };
    }),
    tasks: template.starterTasks.map((task) => ({
      id: createId(),
      profileId,
      goalId,
      ...task,
      status: "todo" as const,
    })),
    createdAt: now,
  };
}

export async function createJourneyFromOnboarding(
  draft: OnboardingDraft,
  repository: JourneyRepository = indexedDbJourneyRepository,
  options: JourneyCreationOptions = {},
): Promise<JourneyData> {
  const journey = buildJourneyFromOnboarding(draft, options);
  await repository.save(journey);
  return journey;
}


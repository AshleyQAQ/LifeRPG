import { validateJourneyData } from "@/lib/validation/schemas";
import type { JourneyData } from "@/types/journey";

/** Fill legacy ownership without changing later multi-goal links. */
export function normalizeJourney(journey: JourneyData): JourneyData {
  const validated = validateJourneyData(journey);
  const timestamp = validated.createdAt;
  return {
    ...validated,
    profile: {
      ...validated.profile,
      updatedAt: validated.profile.updatedAt ?? timestamp,
    },
    mainGoal: {
      ...validated.mainGoal,
      profileId: validated.profile.id,
      isMain: true,
      updatedAt: validated.mainGoal.updatedAt ?? timestamp,
    },
    skills: validated.skills.map((skill, index) => ({
      ...skill,
      profileId: validated.profile.id,
      goalId: skill.goalId ?? validated.mainGoal.id,
      order: skill.order ?? index,
      updatedAt: skill.updatedAt ?? timestamp,
    })),
    tasks: validated.tasks.map((task) => ({
      ...task,
      profileId: validated.profile.id,
      goalId: task.goalId ?? validated.mainGoal.id,
      updatedAt: task.updatedAt ?? timestamp,
    })),
  };
}

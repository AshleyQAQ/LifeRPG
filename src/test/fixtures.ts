import { buildJourneyFromOnboarding } from "@/domain/onboarding/create-journey";
import type { JourneyData, OnboardingDraft } from "@/types/journey";

export const completeDraft: OnboardingDraft = {
  goalTemplateId: "data-science-internship",
  customGoal: "",
  nickname: "Mina",
  currentRole: "undergraduate",
  field: "Information Systems",
  weeklyTime: "5-10",
  skillLevels: {
    Python: "intermediate",
    Statistics: "beginner",
    SQL: "advanced",
    "Machine Learning": "beginner",
  },
};

export function makeJourneyFixture(overrides: Partial<JourneyData> = {}): JourneyData {
  const base = buildJourneyFromOnboarding(completeDraft, {
    createId: (() => {
      let count = 0;
      return () => `test-id-${++count}`;
    })(),
    now: () => new Date("2026-10-01T12:00:00.000Z"),
  });
  return { ...base, ...overrides };
}


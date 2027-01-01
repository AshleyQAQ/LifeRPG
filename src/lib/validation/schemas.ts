import { z } from "zod";
import type {
  AppSetting,
  BackupMetadata,
  CurrentRole,
  Goal,
  GoalTemplateId,
  JourneyData,
  LifeRpgBackup,
  OnboardingDraft,
  Profile,
  Quest,
  Skill,
  SkillLevel,
  WeeklyTime,
  XpEvent,
  XpEventSource,
} from "@/types/journey";

// Keep IDs opaque: reject blank values without silently changing an existing key.
const entityIdSchema = z.string().refine((value) => value.trim().length > 0, {
  message: "An identifier cannot be blank.",
});
const timestampSchema = z.iso.datetime({ offset: true });
const localDateSchema = z.iso.date();

function validateOwnedRows(
  rows: Array<{ id: string; profileId?: string }>,
  profileId: string,
  path: PropertyKey[],
  context: z.RefinementCtx,
) {
  const seen = new Set<string>();
  rows.forEach((row, index) => {
    if (seen.has(row.id)) {
      context.addIssue({
        code: "custom",
        message: "Duplicate identifier in the same table.",
        path: [...path, index, "id"],
      });
    }
    seen.add(row.id);
    if (row.profileId !== undefined && row.profileId !== profileId) {
      context.addIssue({
        code: "custom",
        message: "Record belongs to a different profile.",
        path: [...path, index, "profileId"],
      });
    }
  });
}

export const goalTemplateIdSchema: z.ZodType<GoalTemplateId> = z.enum([
  "data-science-internship",
  "programming",
  "graduate-school",
  "english",
  "fitness",
  "personal-project",
  "custom",
]);

export const currentRoleSchema: z.ZodType<CurrentRole> = z.enum([
  "undergraduate",
  "graduate-student",
  "working-professional",
  "other",
]);

export const weeklyTimeSchema: z.ZodType<WeeklyTime> = z.enum([
  "under-5",
  "5-10",
  "10-15",
  "15-20",
  "20-plus",
]);

export const skillLevelSchema: z.ZodType<SkillLevel> = z.enum([
  "beginner",
  "intermediate",
  "advanced",
]);

export const xpEventSourceSchema: z.ZodType<XpEventSource> = z.enum([
  "quest",
  "skill_level_up",
  "streak",
  "manual",
]);

export const avatarConfigSchema = z.object({
  bodyType: z.string().optional(),
  skinTone: z.string(),
  hairStyle: z.string(),
  hairColor: z.string(),
  eyes: z.string(),
  outfit: z.string(),
  outfitColor: z.string(),
  accessory: z.string().optional(),
  pose: z.string().optional(),
  background: z.string().optional(),
});

export const profileSchema: z.ZodType<Profile> = z.object({
  id: entityIdSchema,
  nickname: z.string().trim().min(1).max(50),
  currentRole: currentRoleSchema,
  field: z.string().trim().min(1).max(100),
  weeklyTime: weeklyTimeSchema,
  level: z.number().int().min(1),
  totalXp: z.number().int().min(0),
  avatar: avatarConfigSchema.optional(),
  createdAt: timestampSchema,
  updatedAt: timestampSchema.optional(),
});

export const goalSchema: z.ZodType<Goal> = z.object({
  id: entityIdSchema,
  profileId: entityIdSchema.optional(),
  title: z.string().trim().min(1).max(200),
  description: z.string().default(""),
  progress: z.number().min(0).max(100),
  status: z.enum(["active", "completed", "archived"]).default("active"),
  isMain: z.boolean().optional(),
  category: z.string().optional(),
  roleTag: z.string().optional(),
  targetDate: localDateSchema.optional(),
  createdAt: timestampSchema,
  updatedAt: timestampSchema.optional(),
});

export const skillSchema: z.ZodType<Skill> = z.object({
  id: entityIdSchema,
  profileId: entityIdSchema.optional(),
  goalId: entityIdSchema.optional(),
  name: z.string().trim().min(1).max(100),
  description: z.string().default(""),
  level: z.number().int().min(1),
  progress: z.number().min(0).max(100),
  status: z.enum(["available", "learning", "mastered"]).default("available"),
  parentSkillId: entityIdSchema.optional(),
  order: z.number().int().optional(),
  category: z.string().optional(),
  createdAt: timestampSchema.optional(),
  updatedAt: timestampSchema.optional(),
});

export const questSchema: z.ZodType<Quest> = z.object({
  id: entityIdSchema,
  profileId: entityIdSchema.optional(),
  goalId: entityIdSchema.optional(),
  skillId: entityIdSchema.optional(),
  title: z.string().trim().min(1).max(200),
  description: z.string().default(""),
  estimatedMinutes: z.number().int().min(1),
  xpReward: z.number().int().min(1),
  status: z.enum(["todo", "in_progress", "completed", "archived"]).default("todo"),
  dueDate: localDateSchema.optional(),
  completedAt: timestampSchema.optional(),
  createdAt: timestampSchema.optional(),
  updatedAt: timestampSchema.optional(),
});

export const xpEventSchema: z.ZodType<XpEvent> = z.object({
  id: entityIdSchema,
  profileId: entityIdSchema,
  amount: z.number().int().min(1),
  source: xpEventSourceSchema,
  sourceId: entityIdSchema.optional(),
  description: z.string().min(1),
  createdAt: timestampSchema,
});

export const appSettingSchema: z.ZodType<AppSetting> = z.object({
  key: entityIdSchema,
  value: z.unknown(),
  updatedAt: timestampSchema,
});

export const journeyDataSchema: z.ZodType<JourneyData> = z.object({
  version: z.literal(1),
  profile: profileSchema,
  mainGoal: goalSchema,
  skills: z.array(skillSchema),
  tasks: z.array(questSchema),
  createdAt: timestampSchema,
}).superRefine((journey, context) => {
  const profileId = journey.profile.id;
  if (journey.mainGoal.profileId !== undefined && journey.mainGoal.profileId !== profileId) {
    context.addIssue({
      code: "custom",
      message: "Main goal belongs to a different profile.",
      path: ["mainGoal", "profileId"],
    });
  }
  validateOwnedRows(journey.skills, profileId, ["skills"], context);
  validateOwnedRows(journey.tasks, profileId, ["tasks"], context);
});

export const onboardingDraftSchema: z.ZodType<OnboardingDraft> = z.object({
  goalTemplateId: goalTemplateIdSchema.nullable(),
  customGoal: z.string(),
  nickname: z.string(),
  currentRole: currentRoleSchema.nullable(),
  field: z.string(),
  weeklyTime: weeklyTimeSchema.nullable(),
  skillLevels: z.record(z.string(), skillLevelSchema),
  avatar: avatarConfigSchema.optional(),
});

export function validateJourneyData(data: unknown): JourneyData {
  return journeyDataSchema.parse(data);
}

export function safeParseJourneyData(data: unknown) {
  return journeyDataSchema.safeParse(data);
}

export const backupMetadataSchema: z.ZodType<BackupMetadata> = z.object({
  totalGoals: z.number().int().min(0),
  totalSkills: z.number().int().min(0),
  totalTasks: z.number().int().min(0),
  totalXpEvents: z.number().int().min(0),
});

export const lifeRpgBackupSchema: z.ZodType<LifeRpgBackup> = z.object({
  format: z.literal("liferpg-backup"),
  version: z.literal(1),
  exportedAt: timestampSchema,
  appVersion: z.string().optional(),
  data: z.object({
    profile: profileSchema,
    goals: z.array(goalSchema),
    skills: z.array(skillSchema),
    tasks: z.array(questSchema),
    xpEvents: z.array(xpEventSchema),
    settings: z.array(appSettingSchema).optional(),
  }),
  stats: backupMetadataSchema.optional(),
}).superRefine((backup, context) => {
  const { data } = backup;
  validateOwnedRows(data.goals, data.profile.id, ["data", "goals"], context);
  validateOwnedRows(data.skills, data.profile.id, ["data", "skills"], context);
  validateOwnedRows(data.tasks, data.profile.id, ["data", "tasks"], context);
  validateOwnedRows(data.xpEvents, data.profile.id, ["data", "xpEvents"], context);
  const settingKeys = new Set<string>();
  data.settings?.forEach((setting, index) => {
    if (settingKeys.has(setting.key)) {
      context.addIssue({
        code: "custom",
        message: "Duplicate setting key.",
        path: ["data", "settings", index, "key"],
      });
    }
    settingKeys.add(setting.key);
  });
});

export function validateBackupData(data: unknown): LifeRpgBackup {
  return lifeRpgBackupSchema.parse(data);
}

export function safeParseBackupData(data: unknown) {
  return lifeRpgBackupSchema.safeParse(data);
}

export const aiProviderIdSchema = z.enum([
  "mock",
  "openai",
  "gemini",
  "anthropic",
  "deepseek",
  "custom",
]);

export const aiProviderConfigSchema = z.object({
  providerId: aiProviderIdSchema,
  apiKey: z.string().default(""),
  model: z.string().min(1),
  baseUrl: z.string().optional(),
  temperature: z.number().min(0).max(2).optional(),
  enabled: z.boolean().default(false),
});

export function validateAiProviderConfig(data: unknown) {
  return aiProviderConfigSchema.parse(data);
}

export function safeParseAiProviderConfig(data: unknown) {
  return aiProviderConfigSchema.safeParse(data);
}




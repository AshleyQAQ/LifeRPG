export type GoalTemplateId =
  | "data-science-internship"
  | "programming"
  | "graduate-school"
  | "english"
  | "fitness"
  | "personal-project"
  | "custom";

export type CurrentRole =
  | "undergraduate"
  | "graduate-student"
  | "working-professional"
  | "other";

export type WeeklyTime = "under-5" | "5-10" | "10-15" | "15-20" | "20-plus";

export type SkillLevel = "beginner" | "intermediate" | "advanced";

export interface AvatarConfig {
  bodyType?: string;
  skinTone: string;
  hairStyle: string;
  hairColor: string;
  eyes: string;
  outfit: string;
  outfitColor: string;
  accessory?: string;
  pose?: string;
  background?: string;
}

export interface Profile {
  id: string;
  nickname: string;
  currentRole: CurrentRole;
  field: string;
  weeklyTime: WeeklyTime;
  level: number;
  totalXp: number;
  avatar?: AvatarConfig;
  createdAt: string;
  updatedAt?: string;
}

export interface Goal {
  id: string;
  profileId?: string;
  title: string;
  description: string;
  progress: number;
  status: "active" | "completed" | "archived";
  isMain?: boolean;
  category?: string;
  roleTag?: string;
  targetDate?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface Skill {
  id: string;
  profileId?: string;
  goalId?: string;
  name: string;
  description: string;
  level: number;
  progress: number;
  status: "available" | "learning" | "mastered";
  parentSkillId?: string;
  order?: number;
  category?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Quest {
  id: string;
  profileId?: string;
  goalId?: string;
  skillId?: string;
  title: string;
  description: string;
  estimatedMinutes: number;
  xpReward: number;
  status: "todo" | "in_progress" | "completed" | "archived";
  dueDate?: string;
  completedAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

export type XpEventSource = "quest" | "skill_level_up" | "streak" | "manual";

export interface XpEvent {
  id: string;
  profileId: string;
  amount: number;
  source: XpEventSource;
  sourceId?: string;
  description: string;
  createdAt: string;
}

export interface AppSetting {
  key: string;
  value: unknown;
  updatedAt: string;
}

export interface JourneyData {
  version: 1;
  profile: Profile;
  mainGoal: Goal;
  skills: Skill[];
  tasks: Quest[];
  createdAt: string;
}

export interface OnboardingDraft {
  goalTemplateId: GoalTemplateId | null;
  customGoal: string;
  nickname: string;
  currentRole: CurrentRole | null;
  field: string;
  weeklyTime: WeeklyTime | null;
  skillLevels: Record<string, SkillLevel>;
  avatar?: AvatarConfig;
}

export interface BackupMetadata {
  totalGoals: number;
  totalSkills: number;
  totalTasks: number;
  totalXpEvents: number;
}

export interface LifeRpgBackup {
  format: "liferpg-backup";
  version: 1;
  exportedAt: string;
  appVersion?: string;
  data: {
    profile: Profile;
    goals: Goal[];
    skills: Skill[];
    tasks: Quest[];
    xpEvents: XpEvent[];
    settings?: AppSetting[];
  };
  stats?: BackupMetadata;
}


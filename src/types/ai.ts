import type { Goal, Quest, Skill } from "@/types/journey";

export type AiProviderId =
  | "mock"
  | "openai"
  | "gemini"
  | "anthropic"
  | "deepseek"
  | "custom";

export interface AiProviderConfig {
  providerId: AiProviderId;
  apiKey: string;
  model: string;
  baseUrl?: string;
  temperature?: number;
  enabled: boolean;
}

export interface GoalDecompositionRequest {
  goalTitle: string;
  description?: string;
  targetRole?: string;
  weeklyHours?: string;
}

export interface GoalDecompositionResult {
  suggestedCategory: string;
  rationale: string;
  recommendedSkills: Array<{
    name: string;
    description: string;
    category?: string;
    level?: number;
  }>;
  starterQuests: Array<{
    title: string;
    description: string;
    estimatedMinutes: number;
    xpReward: number;
    skillName?: string;
  }>;
}

export interface QuestSuggestionRequest {
  currentLevel: number;
  activeGoals: Goal[];
  skills: Skill[];
  recentTasks: Quest[];
}

export interface QuestSuggestionResult {
  quests: Array<{
    title: string;
    description: string;
    estimatedMinutes: number;
    xpReward: number;
    suggestedSkillName?: string;
    suggestedGoalTitle?: string;
  }>;
  coachTip: string;
}

export interface CoachDebriefRequest {
  period: string;
  totalXp: number;
  completedQuests: number;
  focusHours: string;
  topSkills: Skill[];
}

export interface CoachDebriefResult {
  title: string;
  message: string;
  actionableAdvice: string[];
}

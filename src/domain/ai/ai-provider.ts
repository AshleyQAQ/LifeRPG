import type {
  AiProviderConfig,
  CoachDebriefRequest,
  CoachDebriefResult,
  GoalDecompositionRequest,
  GoalDecompositionResult,
  QuestSuggestionRequest,
  QuestSuggestionResult,
} from "@/types/ai";

export interface ConnectionTestResult {
  success: boolean;
  message: string;
  latencyMs?: number;
}

export interface AiProvider {
  testConnection(config: AiProviderConfig): Promise<ConnectionTestResult>;

  decomposeGoal(
    req: GoalDecompositionRequest,
    config: AiProviderConfig,
  ): Promise<GoalDecompositionResult>;

  suggestDailyQuests(
    req: QuestSuggestionRequest,
    config: AiProviderConfig,
  ): Promise<QuestSuggestionResult>;

  generateCoachDebrief(
    req: CoachDebriefRequest,
    config: AiProviderConfig,
  ): Promise<CoachDebriefResult>;
}

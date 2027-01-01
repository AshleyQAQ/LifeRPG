import type {
  AiProviderConfig,
  AiProviderId,
  CoachDebriefRequest,
  CoachDebriefResult,
  GoalDecompositionRequest,
  GoalDecompositionResult,
  QuestSuggestionRequest,
  QuestSuggestionResult,
} from "@/types/ai";
import type { AiProvider, ConnectionTestResult } from "@/domain/ai/ai-provider";
import { mockAiProvider } from "@/domain/ai/providers/mock-ai-provider";
import { openAiCompatibleProvider } from "@/domain/ai/providers/openai-compatible-provider";

export function getDefaultAiConfig(providerId: AiProviderId = "mock"): AiProviderConfig {
  switch (providerId) {
    case "openai":
      return {
        providerId: "openai",
        apiKey: "",
        model: "gpt-4o-mini",
        baseUrl: "https://api.openai.com/v1",
        temperature: 0.7,
        enabled: true,
      };
    case "gemini":
      return {
        providerId: "gemini",
        apiKey: "",
        model: "gemini-1.5-flash",
        baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai",
        temperature: 0.7,
        enabled: true,
      };
    case "anthropic":
      return {
        providerId: "anthropic",
        apiKey: "",
        model: "claude-3-5-sonnet-20241022",
        baseUrl: "https://api.anthropic.com/v1",
        temperature: 0.7,
        enabled: true,
      };
    case "deepseek":
      return {
        providerId: "deepseek",
        apiKey: "",
        model: "deepseek-chat",
        baseUrl: "https://api.deepseek.com",
        temperature: 0.7,
        enabled: true,
      };
    case "custom":
      return {
        providerId: "custom",
        apiKey: "",
        model: "llama3",
        baseUrl: "http://localhost:11434/v1",
        temperature: 0.7,
        enabled: true,
      };
    case "mock":
    default:
      return {
        providerId: "mock",
        apiKey: "",
        model: "offline-simulator",
        baseUrl: "",
        temperature: 0.7,
        enabled: true,
      };
  }
}

export class AiService {
  getProvider(config: AiProviderConfig): AiProvider {
    if (config.providerId === "mock" || !config.enabled || !config.apiKey?.trim()) {
      return mockAiProvider;
    }
    return openAiCompatibleProvider;
  }

  async testConnection(config: AiProviderConfig): Promise<ConnectionTestResult> {
    if (config.providerId === "mock") {
      return mockAiProvider.testConnection(config);
    }
    return openAiCompatibleProvider.testConnection(config);
  }

  async decomposeGoal(
    req: GoalDecompositionRequest,
    config: AiProviderConfig,
  ): Promise<GoalDecompositionResult> {
    const provider = this.getProvider(config);
    return provider.decomposeGoal(req, config);
  }

  async suggestDailyQuests(
    req: QuestSuggestionRequest,
    config: AiProviderConfig,
  ): Promise<QuestSuggestionResult> {
    const provider = this.getProvider(config);
    return provider.suggestDailyQuests(req, config);
  }

  async generateCoachDebrief(
    req: CoachDebriefRequest,
    config: AiProviderConfig,
  ): Promise<CoachDebriefResult> {
    const provider = this.getProvider(config);
    return provider.generateCoachDebrief(req, config);
  }
}

export const aiService = new AiService();

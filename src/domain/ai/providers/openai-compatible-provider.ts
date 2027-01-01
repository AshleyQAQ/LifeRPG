import type {
  AiProviderConfig,
  CoachDebriefRequest,
  CoachDebriefResult,
  GoalDecompositionRequest,
  GoalDecompositionResult,
  QuestSuggestionRequest,
  QuestSuggestionResult,
} from "@/types/ai";
import type { AiProvider, ConnectionTestResult } from "@/domain/ai/ai-provider";
import { mockAiProvider } from "@/domain/ai/providers/mock-ai-provider";

export class OpenAiCompatibleProvider implements AiProvider {
  private getEndpoint(config: AiProviderConfig): string {
    if (config.baseUrl?.trim()) {
      const base = config.baseUrl.trim().replace(/\/+$/, "");
      return base.endsWith("/chat/completions") ? base : `${base}/chat/completions`;
    }

    if (config.providerId === "deepseek") {
      return "https://api.deepseek.com/chat/completions";
    }

    if (config.providerId === "gemini") {
      return "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions";
    }

    // Default OpenAI
    return "https://api.openai.com/v1/chat/completions";
  }

  async testConnection(config: AiProviderConfig): Promise<ConnectionTestResult> {
    if (!config.apiKey?.trim()) {
      return {
        success: false,
        message: "API key is empty. Please enter your API key to test connection.",
      };
    }

    const endpoint = this.getEndpoint(config);
    const start = performance.now();

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${config.apiKey.trim()}`,
        },
        body: JSON.stringify({
          model: config.model || "gpt-4o-mini",
          messages: [{ role: "user", content: "ping" }],
          max_tokens: 5,
        }),
      });

      const elapsed = Math.round(performance.now() - start);

      if (!response.ok) {
        let errMessage = `HTTP error ${response.status}`;
        try {
          const errData = await response.json();
          if (errData?.error?.message) {
            errMessage = errData.error.message;
          }
        } catch {
          // Ignore json parse error
        }
        return {
          success: false,
          message: `Connection failed (${errMessage}).`,
          latencyMs: elapsed,
        };
      }

      return {
        success: true,
        message: `Connected successfully! Latency: ${elapsed}ms. Model: ${config.model}`,
        latencyMs: elapsed,
      };
    } catch (err) {
      return {
        success: false,
        message:
          err instanceof Error
            ? `Network error: ${err.message}`
            : "Connection failed due to network or CORS constraint.",
      };
    }
  }

  async decomposeGoal(
    req: GoalDecompositionRequest,
    config: AiProviderConfig,
  ): Promise<GoalDecompositionResult> {
    if (!config.apiKey || !config.enabled) {
      return mockAiProvider.decomposeGoal(req, config);
    }

    const endpoint = this.getEndpoint(config);
    const systemPrompt = `You are the Game Master AI for LifeRPG. Given a real-life goal, decompose it into a structured skill tree (4 recommended skills) and 3 starter quests with estimatedMinutes and xpReward. Output ONLY valid JSON matching this schema:
{
  "suggestedCategory": string,
  "rationale": string,
  "recommendedSkills": [ { "name": string, "description": string, "category": string, "level": number } ],
  "starterQuests": [ { "title": string, "description": string, "estimatedMinutes": number, "xpReward": number, "skillName": string } ]
}`;

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${config.apiKey.trim()}`,
        },
        body: JSON.stringify({
          model: config.model,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: `Decompose this goal: "${req.goalTitle}". Context: ${req.description ?? ""}` },
          ],
          temperature: config.temperature ?? 0.7,
        }),
      });

      if (!response.ok) {
        return mockAiProvider.decomposeGoal(req, config);
      }

      const data = await response.json();
      const content = data.choices?.[0]?.message?.content;
      if (!content) return mockAiProvider.decomposeGoal(req, config);

      const parsed = JSON.parse(content);
      if (parsed.recommendedSkills && parsed.starterQuests) {
        return parsed as GoalDecompositionResult;
      }
      return mockAiProvider.decomposeGoal(req, config);
    } catch {
      return mockAiProvider.decomposeGoal(req, config);
    }
  }

  async suggestDailyQuests(
    req: QuestSuggestionRequest,
    config: AiProviderConfig,
  ): Promise<QuestSuggestionResult> {
    if (!config.apiKey || !config.enabled) {
      return mockAiProvider.suggestDailyQuests(req, config);
    }

    const endpoint = this.getEndpoint(config);
    const systemPrompt = `You are the AI Game Master in LifeRPG. Suggest 3 daily quests tailored to the adventurer's current level and skills (focusing especially on their lowest-progress abilities). Return ONLY valid JSON:
{
  "quests": [
    { "title": string, "description": string, "estimatedMinutes": number, "xpReward": number, "suggestedSkillName": string, "suggestedGoalTitle": string }
  ],
  "coachTip": string
}`;

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${config.apiKey.trim()}`,
        },
        body: JSON.stringify({
          model: config.model,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: systemPrompt },
            {
              role: "user",
              content: `Adventurer Level: ${req.currentLevel}. Active Goals: ${req.activeGoals.map((g) => g.title).join(", ")}. Skills: ${req.skills.map((s) => `${s.name} (Lv.${s.level}, ${s.progress}%)`).join(", ")}.`,
            },
          ],
          temperature: config.temperature ?? 0.7,
        }),
      });

      if (!response.ok) {
        return mockAiProvider.suggestDailyQuests(req, config);
      }

      const data = await response.json();
      const content = data.choices?.[0]?.message?.content;
      if (!content) return mockAiProvider.suggestDailyQuests(req, config);

      const parsed = JSON.parse(content);
      if (parsed.quests) {
        return parsed as QuestSuggestionResult;
      }
      return mockAiProvider.suggestDailyQuests(req, config);
    } catch {
      return mockAiProvider.suggestDailyQuests(req, config);
    }
  }

  async generateCoachDebrief(
    req: CoachDebriefRequest,
    config: AiProviderConfig,
  ): Promise<CoachDebriefResult> {
    if (!config.apiKey || !config.enabled) {
      return mockAiProvider.generateCoachDebrief(req, config);
    }

    const endpoint = this.getEndpoint(config);
    const systemPrompt = `You are the inspirational RPG Game Master in LifeRPG. Generate an encouraging weekly debrief and 3 actionable growth tips based on user's XP and focus metrics. Return ONLY valid JSON:
{
  "title": string,
  "message": string,
  "actionableAdvice": string[]
}`;

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${config.apiKey.trim()}`,
        },
        body: JSON.stringify({
          model: config.model,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: systemPrompt },
            {
              role: "user",
              content: `Period: ${req.period}. Total XP: ${req.totalXp}. Quests Completed: ${req.completedQuests}. Focus Hours: ${req.focusHours}. Top Skills: ${req.topSkills.map((s) => s.name).join(", ")}.`,
            },
          ],
        }),
      });

      if (!response.ok) {
        return mockAiProvider.generateCoachDebrief(req, config);
      }

      const data = await response.json();
      const content = data.choices?.[0]?.message?.content;
      if (!content) return mockAiProvider.generateCoachDebrief(req, config);

      return JSON.parse(content) as CoachDebriefResult;
    } catch {
      return mockAiProvider.generateCoachDebrief(req, config);
    }
  }
}

export const openAiCompatibleProvider = new OpenAiCompatibleProvider();

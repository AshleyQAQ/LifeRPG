import { beforeEach, describe, expect, it, vi } from "vitest";

import { LifeRpgDatabase } from "@/data/db/database";
import { AiConfigRepository } from "@/domain/ai/ai-config-repository";
import { getDefaultAiConfig } from "@/domain/ai/ai-service";
import { MockAiProvider } from "@/domain/ai/providers/mock-ai-provider";
import { OpenAiCompatibleProvider } from "@/domain/ai/providers/openai-compatible-provider";
import type { Goal, Skill } from "@/types/journey";

describe("AiService & Providers", () => {
  const mockProvider = new MockAiProvider();

  describe("getDefaultAiConfig", () => {
    it("returns mock offline config by default", () => {
      const cfg = getDefaultAiConfig("mock");
      expect(cfg.providerId).toBe("mock");
      expect(cfg.model).toBe("offline-simulator");
      expect(cfg.enabled).toBe(true);
      expect(cfg.apiKey).toBe("");
    });

    it("returns correct presets for OpenAI, Gemini, and DeepSeek", () => {
      const openai = getDefaultAiConfig("openai");
      expect(openai.model).toBe("gpt-4o-mini");
      expect(openai.baseUrl).toContain("api.openai.com");

      const gemini = getDefaultAiConfig("gemini");
      expect(gemini.model).toBe("gemini-1.5-flash");
      expect(gemini.baseUrl).toContain("googleapis.com");

      const deepseek = getDefaultAiConfig("deepseek");
      expect(deepseek.model).toBe("deepseek-chat");
      expect(deepseek.baseUrl).toContain("deepseek.com");
    });
  });

  describe("MockAiProvider", () => {
    it("tests connection successfully in 0-1ms", async () => {
      const res = await mockProvider.testConnection({
        providerId: "mock",
        apiKey: "",
        model: "offline-simulator",
        enabled: true,
      });
      expect(res.success).toBe(true);
      expect(res.message).toContain("Offline Simulator connected");
    });

    it("decomposes a programming goal into skills and starter quests", async () => {
      const res = await mockProvider.decomposeGoal(
        { goalTitle: "Learn Python and Fullstack Programming" },
        getDefaultAiConfig("mock"),
      );
      expect(res.suggestedCategory).toBe("Software Engineering");
      expect(res.recommendedSkills.length).toBeGreaterThanOrEqual(3);
      expect(res.starterQuests.length).toBeGreaterThanOrEqual(2);
      expect(res.starterQuests[0].xpReward).toBeGreaterThan(0);
    });

    it("decomposes a data science goal into skills", async () => {
      const res = await mockProvider.decomposeGoal(
        { goalTitle: "Master Machine Learning and AI" },
        getDefaultAiConfig("mock"),
      );
      expect(res.suggestedCategory).toBe("Data Science & AI");
      expect(res.recommendedSkills.some((s) => s.name.includes("Python") || s.name.includes("Machine Learning"))).toBe(true);
    });

    it("decomposes a fitness goal into resistance and recovery", async () => {
      const res = await mockProvider.decomposeGoal(
        { goalTitle: "Get Fit and build muscle in gym" },
        getDefaultAiConfig("mock"),
      );
      expect(res.suggestedCategory).toBe("Health & Vitality");
      expect(res.recommendedSkills.some((s) => s.name.includes("Strength") || s.name.includes("Nutrition"))).toBe(true);
    });

    it("suggests daily quests prioritizing the lowest-progress skill", async () => {
      const testSkills: Skill[] = [
        {
          id: "s1",
          name: "Python",
          description: "Coding",
          level: 3,
          progress: 80,
          status: "learning",
        },
        {
          id: "s2",
          name: "Statistics",
          description: "Math",
          level: 1,
          progress: 25,
          status: "learning",
        },
      ];

      const testGoals: Goal[] = [
        {
          id: "g1",
          title: "Data Science Internship",
          description: "Get hired",
          progress: 50,
          status: "active",
          isMain: true,
          createdAt: new Date().toISOString(),
        },
      ];

      const res = await mockProvider.suggestDailyQuests(
        {
          currentLevel: 4,
          activeGoals: testGoals,
          skills: testSkills,
          recentTasks: [],
        },
        getDefaultAiConfig("mock"),
      );

      expect(res.quests.length).toBe(3);
      expect(res.coachTip).toContain("Statistics");
      expect(res.quests[0].suggestedSkillName).toBe("Statistics");
    });

    it("generates an inspiring coach debrief", async () => {
      const res = await mockProvider.generateCoachDebrief(
        {
          period: "this week",
          totalXp: 280,
          completedQuests: 6,
          focusHours: "4.5h",
          topSkills: [],
        },
        getDefaultAiConfig("mock"),
      );

      expect(res.title).toContain("Formidable Growth");
      expect(res.message).toContain("+280 XP");
      expect(res.actionableAdvice.length).toBe(3);
    });
  });

  describe("OpenAiCompatibleProvider Fallbacks", () => {
    const openaiProvider = new OpenAiCompatibleProvider();

    it("falls back to MockAiProvider when apiKey is missing", async () => {
      const res = await openaiProvider.decomposeGoal(
        { goalTitle: "Software Developer" },
        {
          providerId: "openai",
          apiKey: "",
          model: "gpt-4o-mini",
          enabled: true,
        },
      );
      expect(res.suggestedCategory).toBe("Software Engineering");
    });

    it("handles connection test with empty API key gracefully", async () => {
      const res = await openaiProvider.testConnection({
        providerId: "openai",
        apiKey: "   ",
        model: "gpt-4o-mini",
        enabled: true,
      });
      expect(res.success).toBe(false);
      expect(res.message).toContain("API key is empty");
    });

    it("tests connection with mock fetch", async () => {
      const originalFetch = globalThis.fetch;
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ choices: [{ message: { content: "pong" } }] }),
      } as unknown as Response);

      try {
        const res = await openaiProvider.testConnection({
          providerId: "openai",
          apiKey: "sk-fake-key",
          model: "gpt-4o-mini",
          enabled: true,
        });

        expect(res.success).toBe(true);
        expect(res.message).toContain("Connected successfully");
      } finally {
        globalThis.fetch = originalFetch;
      }
    });
  });

  describe("AiConfigRepository", () => {
    let testDb: LifeRpgDatabase;
    let repo: AiConfigRepository;

    beforeEach(() => {
      testDb = new LifeRpgDatabase(`test-ai-db-${Date.now()}-${Math.random()}`);
      repo = new AiConfigRepository(testDb);
    });

    it("returns default config when database is empty", async () => {
      const cfg = await repo.getConfig();
      expect(cfg.providerId).toBe("mock");
    });

    it("persists and retrieves AI configuration", async () => {
      const customConfig = {
        providerId: "deepseek" as const,
        apiKey: "sk-test-deepseek-key",
        model: "deepseek-chat",
        baseUrl: "https://api.deepseek.com",
        temperature: 0.8,
        enabled: true,
      };

      await repo.saveConfig(customConfig);
      const loaded = await repo.getConfig();

      expect(loaded.providerId).toBe("deepseek");
      expect(loaded.apiKey).toBe("sk-test-deepseek-key");
      expect(loaded.model).toBe("deepseek-chat");
    });
  });
});

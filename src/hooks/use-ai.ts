"use client";

import { useCallback, useEffect, useState } from "react";

import {
  AI_CONFIG_CHANGED_EVENT,
  aiConfigRepository,
} from "@/domain/ai/ai-config-repository";
import { aiService, getDefaultAiConfig } from "@/domain/ai/ai-service";
import type { ConnectionTestResult } from "@/domain/ai/ai-provider";
import type {
  AiProviderConfig,
  CoachDebriefRequest,
  CoachDebriefResult,
  GoalDecompositionRequest,
  GoalDecompositionResult,
  QuestSuggestionRequest,
  QuestSuggestionResult,
} from "@/types/ai";

export interface UseAiReturn {
  config: AiProviderConfig;
  isLoading: boolean;
  isConfigured: boolean;
  saveConfig: (newConfig: AiProviderConfig) => Promise<void>;
  updateConfig: (patch: Partial<AiProviderConfig>) => Promise<void>;
  testConnection: (customConfig?: AiProviderConfig) => Promise<ConnectionTestResult>;
  decomposeGoal: (req: GoalDecompositionRequest) => Promise<GoalDecompositionResult>;
  suggestDailyQuests: (req: QuestSuggestionRequest) => Promise<QuestSuggestionResult>;
  generateCoachDebrief: (req: CoachDebriefRequest) => Promise<CoachDebriefResult>;
  resetToDefault: (providerId?: AiProviderConfig["providerId"]) => Promise<void>;
}

const demoConfig = getDefaultAiConfig("mock");

export function useAi(enabled = true): UseAiReturn {
  const [config, setConfig] = useState<AiProviderConfig>(() =>
    enabled ? aiConfigRepository.getSyncConfig() : demoConfig,
  );
  const [isLoading, setIsLoading] = useState(true);

  const loadConfig = useCallback(async () => {
    try {
      const stored = await aiConfigRepository.getConfig();
      setConfig(stored);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!enabled) return;
    void loadConfig();

    const handleConfigChange = () => {
      void loadConfig();
    };

    window.addEventListener(AI_CONFIG_CHANGED_EVENT, handleConfigChange);
    return () => {
      window.removeEventListener(AI_CONFIG_CHANGED_EVENT, handleConfigChange);
    };
  }, [enabled, loadConfig]);

  const saveConfig = useCallback(async (newConfig: AiProviderConfig) => {
    if (!enabled) return;
    await aiConfigRepository.saveConfig(newConfig);
    setConfig(newConfig);
  }, [enabled]);

  const updateConfig = useCallback(
    async (patch: Partial<AiProviderConfig>) => {
      if (!enabled) return;
      const merged: AiProviderConfig = {
        ...config,
        ...patch,
      };
      await aiConfigRepository.saveConfig(merged);
      setConfig(merged);
    },
    [config, enabled],
  );

  const testConnection = useCallback(
    async (customConfig?: AiProviderConfig): Promise<ConnectionTestResult> => {
      return aiService.testConnection(enabled ? (customConfig ?? config) : demoConfig);
    },
    [config, enabled],
  );

  const decomposeGoal = useCallback(
    async (req: GoalDecompositionRequest): Promise<GoalDecompositionResult> => {
      return aiService.decomposeGoal(req, enabled ? config : demoConfig);
    },
    [config, enabled],
  );

  const suggestDailyQuests = useCallback(
    async (req: QuestSuggestionRequest): Promise<QuestSuggestionResult> => {
      return aiService.suggestDailyQuests(req, enabled ? config : demoConfig);
    },
    [config, enabled],
  );

  const generateCoachDebrief = useCallback(
    async (req: CoachDebriefRequest): Promise<CoachDebriefResult> => {
      return aiService.generateCoachDebrief(req, enabled ? config : demoConfig);
    },
    [config, enabled],
  );

  const resetToDefault = useCallback(
    async (providerId?: AiProviderConfig["providerId"]) => {
      if (!enabled) return;
      const fresh = getDefaultAiConfig(providerId ?? config.providerId);
      await aiConfigRepository.saveConfig(fresh);
      setConfig(fresh);
    },
    [config.providerId, enabled],
  );

  const isConfigured =
    config.providerId === "mock" ||
    (config.enabled && Boolean(config.apiKey?.trim()));

  return {
    config: enabled ? config : demoConfig,
    isLoading: enabled ? isLoading : false,
    isConfigured,
    saveConfig,
    updateConfig,
    testConnection,
    decomposeGoal,
    suggestDailyQuests,
    generateCoachDebrief,
    resetToDefault,
  };
}

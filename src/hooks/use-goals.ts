"use client";

import { useCallback, useSyncExternalStore } from "react";

import { goalRepository } from "@/data/repositories/goal-repository";
import { subscribeToJourneyChanges } from "@/data/repositories/indexed-db-journey-repository";
import { profileRepository } from "@/data/repositories/profile-repository";
import type { Goal } from "@/types/journey";

export interface GoalsStoreState {
  goals: Goal[];
  profileId: string | null;
  isLoading: boolean;
}

let globalGoalsState: GoalsStoreState = {
  goals: [],
  profileId: null,
  isLoading: true,
};

const listeners = new Set<() => void>();

function emitChange(): void {
  listeners.forEach((listener) => listener());
}

let loadPromise: Promise<Goal[]> | null = null;

export async function reloadGoals(): Promise<Goal[]> {
  try {
    const profile = await profileRepository.getProfile();
    if (!profile) {
      globalGoalsState = {
        goals: [],
        profileId: null,
        isLoading: false,
      };
    } else {
      const items = await goalRepository.getGoals(profile.id);
      globalGoalsState = {
        goals: items,
        profileId: profile.id,
        isLoading: false,
      };
    }
  } catch {
    globalGoalsState = {
      goals: [],
      profileId: null,
      isLoading: false,
    };
  }
  emitChange();
  return globalGoalsState.goals;
}

export function resetGoalsState(): void {
  globalGoalsState = {
    goals: [],
    profileId: null,
    isLoading: true,
  };
  loadPromise = null;
  emitChange();
}

function initLoad(): void {
  if (typeof window === "undefined") return;
  if (!loadPromise) {
    loadPromise = reloadGoals();
  }
}

function subscribe(onStoreChange: () => void): () => void {
  listeners.add(onStoreChange);
  initLoad();

  const unsubscribeEvents = subscribeToJourneyChanges(() => {
    reloadGoals();
  });

  return () => {
    listeners.delete(onStoreChange);
    unsubscribeEvents();
  };
}

function getSnapshot(): GoalsStoreState {
  return globalGoalsState;
}

const serverSnapshot: GoalsStoreState = {
  goals: [],
  profileId: null,
  isLoading: true,
};

function getServerSnapshot(): GoalsStoreState {
  return serverSnapshot;
}

const disabledSnapshot: GoalsStoreState = {
  goals: [],
  profileId: null,
  isLoading: false,
};
const subscribeDisabled = () => () => undefined;
const getDisabledSnapshot = () => disabledSnapshot;

export interface UseGoalsReturn {
  goals: Goal[];
  mainGoal: Goal | null;
  isLoading: boolean;
  addGoal: (goal: Omit<Goal, "id" | "createdAt" | "updatedAt">) => Promise<void>;
  updateGoal: (id: string, updates: Partial<Goal>) => Promise<void>;
  updateProgress: (id: string, progress: number) => Promise<void>;
  setMainGoal: (goalId: string) => Promise<void>;
  deleteGoal: (id: string) => Promise<void>;
  refresh: () => Promise<void>;
}

export function useGoals(enabled = true): UseGoalsReturn {
  const { goals, profileId, isLoading } = useSyncExternalStore(
    enabled ? subscribe : subscribeDisabled,
    enabled ? getSnapshot : getDisabledSnapshot,
    enabled ? getServerSnapshot : getDisabledSnapshot,
  );

  const mainGoal = goals.find((g) => g.isMain) ?? goals[0] ?? null;

  const addGoal = useCallback(
    async (goalData: Omit<Goal, "id" | "createdAt" | "updatedAt">) => {
      let currentProfileId: string | undefined = profileId ?? undefined;
      if (!currentProfileId) {
        const profile = await profileRepository.getProfile();
        currentProfileId = profile?.id;
      }
      const newGoal: Goal = {
        ...goalData,
        id: crypto.randomUUID(),
        profileId: currentProfileId,
        createdAt: new Date().toISOString(),
      };
      await goalRepository.addGoal(newGoal);
      await reloadGoals();
    },
    [profileId],
  );

  const updateGoal = useCallback(
    async (id: string, updates: Partial<Goal>) => {
      await goalRepository.updateGoal(id, updates);
      await reloadGoals();
    },
    [],
  );

  const updateProgress = useCallback(
    async (id: string, progress: number) => {
      await goalRepository.updateGoalProgress(id, progress);
      await reloadGoals();
    },
    [],
  );

  const setMain = useCallback(
    async (goalId: string) => {
      if (!profileId) return;
      await goalRepository.setMainGoal(profileId, goalId);
      await reloadGoals();
    },
    [profileId],
  );

  const deleteGoal = useCallback(
    async (id: string) => {
      await goalRepository.deleteGoal(id);
      await reloadGoals();
    },
    [],
  );

  const refresh = useCallback(async () => {
    await reloadGoals();
  }, []);

  return {
    goals,
    mainGoal,
    isLoading,
    addGoal,
    updateGoal,
    updateProgress,
    setMainGoal: setMain,
    deleteGoal,
    refresh,
  };
}

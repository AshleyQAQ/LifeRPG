"use client";

import { useCallback, useSyncExternalStore } from "react";

import { subscribeToJourneyChanges } from "@/data/repositories/indexed-db-journey-repository";
import { profileRepository } from "@/data/repositories/profile-repository";
import { taskRepository } from "@/data/repositories/task-repository";
import type { Quest, XpEvent } from "@/types/journey";

export interface QuestsStoreState {
  quests: Quest[];
  xpEvents: XpEvent[];
  profileId: string | null;
  isLoading: boolean;
}

let globalQuestsState: QuestsStoreState = {
  quests: [],
  xpEvents: [],
  profileId: null,
  isLoading: true,
};

const listeners = new Set<() => void>();

function emitChange(): void {
  listeners.forEach((listener) => listener());
}

let loadPromise: Promise<{ quests: Quest[]; xpEvents: XpEvent[] }> | null = null;

export async function reloadQuests(): Promise<{ quests: Quest[]; xpEvents: XpEvent[] }> {
  try {
    const profile = await profileRepository.getProfile();
    if (!profile) {
      globalQuestsState = {
        quests: [],
        xpEvents: [],
        profileId: null,
        isLoading: false,
      };
    } else {
      const [tasks, events] = await Promise.all([
        taskRepository.getTasks(profile.id),
        profileRepository.getXpEvents(profile.id),
      ]);
      globalQuestsState = {
        quests: tasks,
        xpEvents: events,
        profileId: profile.id,
        isLoading: false,
      };
    }
  } catch {
    globalQuestsState = {
      quests: [],
      xpEvents: [],
      profileId: null,
      isLoading: false,
    };
  }
  emitChange();
  return {
    quests: globalQuestsState.quests,
    xpEvents: globalQuestsState.xpEvents,
  };
}

export function resetQuestsState(): void {
  globalQuestsState = {
    quests: [],
    xpEvents: [],
    profileId: null,
    isLoading: true,
  };
  loadPromise = null;
  emitChange();
}

function initLoad(): void {
  if (typeof window === "undefined") return;
  if (!loadPromise) {
    loadPromise = reloadQuests();
  }
}

function subscribe(onStoreChange: () => void): () => void {
  listeners.add(onStoreChange);
  initLoad();

  const unsubscribeEvents = subscribeToJourneyChanges(() => {
    reloadQuests();
  });

  return () => {
    listeners.delete(onStoreChange);
    unsubscribeEvents();
  };
}

function getSnapshot(): QuestsStoreState {
  return globalQuestsState;
}

const serverSnapshot: QuestsStoreState = {
  quests: [],
  xpEvents: [],
  profileId: null,
  isLoading: true,
};

function getServerSnapshot(): QuestsStoreState {
  return serverSnapshot;
}

const disabledSnapshot: QuestsStoreState = {
  quests: [],
  xpEvents: [],
  profileId: null,
  isLoading: false,
};
const subscribeDisabled = () => () => undefined;
const getDisabledSnapshot = () => disabledSnapshot;

export interface UseQuestsReturn {
  quests: Quest[];
  xpEvents: XpEvent[];
  isLoading: boolean;
  addQuest: (quest: Omit<Quest, "id" | "createdAt" | "updatedAt">) => Promise<void>;
  updateQuest: (id: string, updates: Partial<Quest>) => Promise<void>;
  updateStatus: (id: string, status: Quest["status"]) => Promise<void>;
  completeQuest: (
    id: string,
  ) => Promise<{ task: Quest; xpEarned: number; newLevel: number; newTotalXp: number }>;
  deleteQuest: (id: string) => Promise<void>;
  refresh: () => Promise<void>;
}

export function useQuests(enabled = true): UseQuestsReturn {
  const { quests, xpEvents, profileId, isLoading } = useSyncExternalStore(
    enabled ? subscribe : subscribeDisabled,
    enabled ? getSnapshot : getDisabledSnapshot,
    enabled ? getServerSnapshot : getDisabledSnapshot,
  );

  const addQuest = useCallback(
    async (questData: Omit<Quest, "id" | "createdAt" | "updatedAt">) => {
      let currentProfileId: string | undefined = profileId ?? undefined;
      if (!currentProfileId) {
        const profile = await profileRepository.getProfile();
        currentProfileId = profile?.id;
      }
      const newQuest: Quest = {
        ...questData,
        id: crypto.randomUUID(),
        profileId: currentProfileId,
        createdAt: new Date().toISOString(),
      };
      await taskRepository.addTask(newQuest);
      await reloadQuests();
    },
    [profileId],
  );

  const updateQuest = useCallback(
    async (id: string, updates: Partial<Quest>) => {
      await taskRepository.updateTask(id, updates);
      await reloadQuests();
    },
    [],
  );

  const updateStatus = useCallback(
    async (id: string, status: Quest["status"]) => {
      await taskRepository.updateTaskStatus(id, status);
      await reloadQuests();
    },
    [],
  );

  const completeQuest = useCallback(
    async (id: string) => {
      const result = await taskRepository.completeTask(id);
      await reloadQuests();
      return result;
    },
    [],
  );

  const deleteQuest = useCallback(
    async (id: string) => {
      await taskRepository.deleteTask(id);
      await reloadQuests();
    },
    [],
  );

  const refresh = useCallback(async () => {
    await reloadQuests();
  }, []);

  return {
    quests,
    xpEvents,
    isLoading,
    addQuest,
    updateQuest,
    updateStatus,
    completeQuest,
    deleteQuest,
    refresh,
  };
}

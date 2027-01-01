"use client";

import { useCallback, useSyncExternalStore } from "react";

import { subscribeToJourneyChanges } from "@/data/repositories/indexed-db-journey-repository";
import { profileRepository } from "@/data/repositories/profile-repository";
import { skillRepository } from "@/data/repositories/skill-repository";
import type { Skill } from "@/types/journey";

export interface SkillsStoreState {
  skills: Skill[];
  profileId: string | null;
  isLoading: boolean;
}

let globalSkillsState: SkillsStoreState = {
  skills: [],
  profileId: null,
  isLoading: true,
};

const listeners = new Set<() => void>();

function emitChange(): void {
  listeners.forEach((listener) => listener());
}

let loadPromise: Promise<Skill[]> | null = null;

export async function reloadSkills(): Promise<Skill[]> {
  try {
    const profile = await profileRepository.getProfile();
    if (!profile) {
      globalSkillsState = {
        skills: [],
        profileId: null,
        isLoading: false,
      };
    } else {
      const items = await skillRepository.getSkills(profile.id);
      globalSkillsState = {
        skills: items,
        profileId: profile.id,
        isLoading: false,
      };
    }
  } catch {
    globalSkillsState = {
      skills: [],
      profileId: null,
      isLoading: false,
    };
  }
  emitChange();
  return globalSkillsState.skills;
}

export function resetSkillsState(): void {
  globalSkillsState = {
    skills: [],
    profileId: null,
    isLoading: true,
  };
  loadPromise = null;
  emitChange();
}

function initLoad(): void {
  if (typeof window === "undefined") return;
  if (!loadPromise) {
    loadPromise = reloadSkills();
  }
}

function subscribe(onStoreChange: () => void): () => void {
  listeners.add(onStoreChange);
  initLoad();

  const unsubscribeEvents = subscribeToJourneyChanges(() => {
    reloadSkills();
  });

  return () => {
    listeners.delete(onStoreChange);
    unsubscribeEvents();
  };
}

function getSnapshot(): SkillsStoreState {
  return globalSkillsState;
}

const serverSnapshot: SkillsStoreState = {
  skills: [],
  profileId: null,
  isLoading: true,
};

function getServerSnapshot(): SkillsStoreState {
  return serverSnapshot;
}

const disabledSnapshot: SkillsStoreState = {
  skills: [],
  profileId: null,
  isLoading: false,
};
const subscribeDisabled = () => () => undefined;
const getDisabledSnapshot = () => disabledSnapshot;

export interface UseSkillsReturn {
  skills: Skill[];
  isLoading: boolean;
  addSkill: (skill: Omit<Skill, "id" | "createdAt" | "updatedAt">) => Promise<void>;
  updateSkill: (id: string, updates: Partial<Skill>) => Promise<void>;
  updateProgress: (id: string, progress: number) => Promise<void>;
  levelUp: (id: string) => Promise<void>;
  deleteSkill: (id: string) => Promise<void>;
  refresh: () => Promise<void>;
}

export function useSkills(enabled = true): UseSkillsReturn {
  const { skills, profileId, isLoading } = useSyncExternalStore(
    enabled ? subscribe : subscribeDisabled,
    enabled ? getSnapshot : getDisabledSnapshot,
    enabled ? getServerSnapshot : getDisabledSnapshot,
  );

  const addSkill = useCallback(
    async (skillData: Omit<Skill, "id" | "createdAt" | "updatedAt">) => {
      let currentProfileId: string | undefined = profileId ?? undefined;
      if (!currentProfileId) {
        const profile = await profileRepository.getProfile();
        currentProfileId = profile?.id;
      }
      const newSkill: Skill = {
        ...skillData,
        id: crypto.randomUUID(),
        profileId: currentProfileId,
        createdAt: new Date().toISOString(),
      };
      await skillRepository.addSkill(newSkill);
      await reloadSkills();
    },
    [profileId],
  );

  const updateSkill = useCallback(
    async (id: string, updates: Partial<Skill>) => {
      await skillRepository.updateSkill(id, updates);
      await reloadSkills();
    },
    [],
  );

  const updateProgress = useCallback(
    async (id: string, progress: number) => {
      await skillRepository.updateSkillProgress(id, progress);
      await reloadSkills();
    },
    [],
  );

  const levelUp = useCallback(
    async (id: string) => {
      await skillRepository.levelUpSkill(id);
      await reloadSkills();
    },
    [],
  );

  const deleteSkill = useCallback(
    async (id: string) => {
      await skillRepository.deleteSkill(id);
      await reloadSkills();
    },
    [],
  );

  const refresh = useCallback(async () => {
    await reloadSkills();
  }, []);

  return {
    skills,
    isLoading,
    addSkill,
    updateSkill,
    updateProgress,
    levelUp,
    deleteSkill,
    refresh,
  };
}

"use client";

import { useSyncExternalStore } from "react";

import {
  indexedDbJourneyRepository,
  subscribeToJourneyChanges,
} from "@/data/repositories/indexed-db-journey-repository";
import type { JourneyData } from "@/types/journey";

export interface JourneyStoreState {
  journey: JourneyData | null;
  isLoading: boolean;
  error?: string;
}

let globalState: JourneyStoreState = {
  journey: null,
  isLoading: true,
};

const listeners = new Set<() => void>();

function emitChange(): void {
  listeners.forEach((listener) => listener());
}

let loadPromise: Promise<JourneyData | null> | null = null;
let loadVersion = 0;

export async function reloadJourney(): Promise<JourneyData | null> {
  const version = ++loadVersion;
  try {
    const data = await indexedDbJourneyRepository.load();
    if (version !== loadVersion) return globalState.journey;
    globalState = {
      journey: data,
      isLoading: false,
    };
  } catch {
    if (version !== loadVersion) return globalState.journey;
    globalState = {
      journey: globalState.journey,
      isLoading: false,
      error: "We could not read your local data. It has not been deleted. Try again or check your browser storage permissions.",
    };
  }
  emitChange();
  return globalState.journey;
}

export function resetJourneyState(): void {
  loadVersion++;
  globalState = {
    journey: null,
    isLoading: true,
  };
  loadPromise = null;
  emitChange();
}

function initLoad(): void {
  if (typeof window === "undefined") return;
  if (!loadPromise) {
    loadPromise = reloadJourney();
  }
}

function subscribe(onStoreChange: () => void): () => void {
  listeners.add(onStoreChange);
  initLoad();

  const unsubscribeEvents = subscribeToJourneyChanges(() => {
    reloadJourney();
  });

  return () => {
    listeners.delete(onStoreChange);
    unsubscribeEvents();
  };
}

function getSnapshot(): JourneyStoreState {
  return globalState;
}

const serverSnapshot: JourneyStoreState = {
  journey: null,
  isLoading: true,
};

function getServerSnapshot(): JourneyStoreState {
  return serverSnapshot;
}

const disabledSnapshot: JourneyStoreState = { journey: null, isLoading: false };
const disabledSubscribe = () => () => undefined;
const getDisabledSnapshot = () => disabledSnapshot;

export function useJourneyState(enabled = true): JourneyStoreState {
  return useSyncExternalStore(
    enabled ? subscribe : disabledSubscribe,
    enabled ? getSnapshot : getDisabledSnapshot,
    enabled ? getServerSnapshot : getDisabledSnapshot,
  );
}

export function useJourney(enabled = true): JourneyData | null {
  const { journey } = useJourneyState(enabled);
  return journey;
}

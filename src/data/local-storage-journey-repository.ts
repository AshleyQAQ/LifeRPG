import { safeParseJourneyData, validateJourneyData } from "@/lib/validation/schemas";
import type { JourneyData } from "@/types/journey";

export const JOURNEY_STORAGE_KEY = "liferpg.journey.v1";
const JOURNEY_CHANGED_EVENT = "liferpg:journey-changed";

/** Legacy format reader/writer retained for migration and compatibility only. */
export const browserJourneyRepository = {
  load() {
    if (typeof window === "undefined") return null;

    try {
      const raw = window.localStorage.getItem(JOURNEY_STORAGE_KEY);
      if (!raw) return null;
      const parsed: unknown = JSON.parse(raw);
      const result = safeParseJourneyData(parsed);
      return result.success ? result.data : null;
    } catch {
      return null;
    }
  },

  save(journey: JourneyData) {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(JOURNEY_STORAGE_KEY, JSON.stringify(validateJourneyData(journey)));
    window.dispatchEvent(new Event(JOURNEY_CHANGED_EVENT));
  },

  clear() {
    if (typeof window === "undefined") return;
    window.localStorage.removeItem(JOURNEY_STORAGE_KEY);
    window.dispatchEvent(new Event(JOURNEY_CHANGED_EVENT));
  },
};

export function subscribeToJourney(onStoreChange: () => void) {
  if (typeof window === "undefined") return () => undefined;

  const handleStorage = (event: StorageEvent) => {
    if (event.key === JOURNEY_STORAGE_KEY) onStoreChange();
  };
  window.addEventListener("storage", handleStorage);
  window.addEventListener(JOURNEY_CHANGED_EVENT, onStoreChange);

  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(JOURNEY_CHANGED_EVENT, onStoreChange);
  };
}

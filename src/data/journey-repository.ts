import type { JourneyData } from "@/types/journey";

export interface JourneyRepository {
  load(): Promise<JourneyData | null> | JourneyData | null;
  save(journey: JourneyData): Promise<void> | void;
  clear(): Promise<void> | void;
}

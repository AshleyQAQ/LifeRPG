import { getDatabase, type LifeRpgDatabase } from "@/data/db/database";
import { getDefaultAiConfig } from "@/domain/ai/ai-service";
import { safeParseAiProviderConfig, validateAiProviderConfig } from "@/lib/validation/schemas";
import type { AiProviderConfig } from "@/types/ai";

export const AI_CONFIG_KEY = "ai-provider-config";
export const AI_CONFIG_LOCAL_STORAGE_KEY = "liferpg_ai_config";
export const AI_CONFIG_CHANGED_EVENT = "liferpg:ai-config-changed";

export function notifyAiConfigChanged(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(AI_CONFIG_CHANGED_EVENT));
  }
}

export class AiConfigRepository {
  private dbInstance?: LifeRpgDatabase;

  constructor(db?: LifeRpgDatabase) {
    this.dbInstance = db;
  }

  get db(): LifeRpgDatabase {
    return this.dbInstance ?? getDatabase();
  }

  getSyncConfig(): AiProviderConfig {
    if (typeof window === "undefined") {
      return getDefaultAiConfig("mock");
    }

    try {
      const raw = window.localStorage.getItem(AI_CONFIG_LOCAL_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const result = safeParseAiProviderConfig(parsed);
        if (result.success) {
          return result.data;
        }
      }
    } catch {
      // Ignore fallback
    }

    return getDefaultAiConfig("mock");
  }

  async getConfig(): Promise<AiProviderConfig> {
    if (typeof window === "undefined") {
      return getDefaultAiConfig("mock");
    }

    try {
      const setting = await this.db.settings.get(AI_CONFIG_KEY);
      if (setting && setting.value) {
        const result = safeParseAiProviderConfig(setting.value);
        if (result.success) {
          // Sync to localStorage
          window.localStorage.setItem(
            AI_CONFIG_LOCAL_STORAGE_KEY,
            JSON.stringify(result.data),
          );
          return result.data;
        }
      }

      // Check localStorage fallback
      const localRaw = window.localStorage.getItem(AI_CONFIG_LOCAL_STORAGE_KEY);
      if (localRaw) {
        const parsed = JSON.parse(localRaw);
        const result = safeParseAiProviderConfig(parsed);
        if (result.success) {
          await this.saveConfig(result.data);
          return result.data;
        }
      }
    } catch {
      // Ignore database access error, fall through to default
    }

    return getDefaultAiConfig("mock");
  }

  async saveConfig(config: AiProviderConfig): Promise<void> {
    const validated = validateAiProviderConfig(config);

    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(
          AI_CONFIG_LOCAL_STORAGE_KEY,
          JSON.stringify(validated),
        );
      } catch {
        // Ignore localStorage quota error
      }
    }

    try {
      await this.db.settings.put({
        key: AI_CONFIG_KEY,
        value: validated,
        updatedAt: new Date().toISOString(),
      });
    } catch {
      // Fallback allowed
    }

    notifyAiConfigChanged();
  }
}

export const aiConfigRepository = new AiConfigRepository();

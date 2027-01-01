"use client";

import { useState } from "react";
import {
  Bot,
  Check,
  Eye,
  EyeOff,
  Globe,
  Key,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getDefaultAiConfig } from "@/domain/ai/ai-service";
import { useAi } from "@/hooks/use-ai";
import type { AiProviderConfig, AiProviderId } from "@/types/ai";

interface ProviderOption {
  id: AiProviderId;
  label: string;
  badge: string;
  description: string;
  defaultModel: string;
  defaultBaseUrl: string;
  presets: string[];
}

const PROVIDER_OPTIONS: ProviderOption[] = [
  {
    id: "mock",
    label: "Offline Simulator",
    badge: "Built-in / Free",
    description: "Built-in heuristic game master. 100% offline, zero latency, no API key required.",
    defaultModel: "offline-simulator",
    defaultBaseUrl: "",
    presets: ["offline-simulator"],
  },
  {
    id: "openai",
    label: "OpenAI",
    badge: "Cloud / BYOK",
    description: "Connect GPT-4o and mini models using your personal OpenAI API key.",
    defaultModel: "gpt-4o-mini",
    defaultBaseUrl: "https://api.openai.com/v1",
    presets: ["gpt-4o-mini", "gpt-4o"],
  },
  {
    id: "gemini",
    label: "Google Gemini",
    badge: "Cloud / BYOK",
    description: "Connect Gemini 1.5 Flash and Pro models via Google AI Studio API key.",
    defaultModel: "gemini-1.5-flash",
    defaultBaseUrl: "https://generativelanguage.googleapis.com/v1beta/openai",
    presets: ["gemini-1.5-flash", "gemini-1.5-pro"],
  },
  {
    id: "deepseek",
    label: "DeepSeek",
    badge: "Cloud / BYOK",
    description: "High-performance, cost-effective reasoning via DeepSeek API key.",
    defaultModel: "deepseek-chat",
    defaultBaseUrl: "https://api.deepseek.com",
    presets: ["deepseek-chat", "deepseek-reasoner"],
  },
  {
    id: "custom",
    label: "Custom / Local (Ollama)",
    badge: "Localhost / vLLM",
    description: "Point to local models running via Ollama, LM Studio, or custom proxy servers.",
    defaultModel: "llama3",
    defaultBaseUrl: "http://localhost:11434/v1",
    presets: ["llama3", "mistral", "qwen2.5"],
  },
];

export function AiProviderCard({ isDemo = false }: { isDemo?: boolean }) {
  if (isDemo) {
    return (
      <section className="rounded-2xl border bg-card p-5 shadow-xs sm:p-6">
        <h2 className="text-base font-semibold">AI Provider</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Demo mode uses the built-in Offline Simulator. Your saved provider settings stay private and unchanged.
        </p>
      </section>
    );
  }

  return <PersonalAiProviderCard />;
}

function PersonalAiProviderCard() {
  const { config, saveConfig, testConnection } = useAi();

  return (
    <AiProviderCardForm
      key={`${config.providerId}-${config.model}-${config.apiKey}-${config.baseUrl ?? ""}`}
      config={config}
      saveConfig={saveConfig}
      testConnection={testConnection}
    />
  );
}

function AiProviderCardForm({
  config,
  saveConfig,
  testConnection,
}: {
  config: AiProviderConfig;
  saveConfig: (c: AiProviderConfig) => Promise<void>;
  testConnection: (c?: AiProviderConfig) => Promise<{
    success: boolean;
    message: string;
    latencyMs?: number;
  }>;
}) {
  const [form, setForm] = useState<AiProviderConfig>(config);
  const [showKey, setShowKey] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [testResult, setTestResult] = useState<{
    success: boolean;
    message: string;
    latencyMs?: number;
  } | null>(null);

  const activeProviderMeta =
    PROVIDER_OPTIONS.find((p) => p.id === form.providerId) || PROVIDER_OPTIONS[0];

  function handleProviderSelect(providerId: AiProviderId) {
    const meta = PROVIDER_OPTIONS.find((p) => p.id === providerId);
    if (!meta) return;

    const freshDefault = getDefaultAiConfig(providerId);

    setForm((prev) => ({
      ...prev,
      providerId,
      model: meta.defaultModel,
      baseUrl: meta.defaultBaseUrl,
      apiKey: providerId === "mock" ? "" : prev.apiKey,
      enabled: true,
      temperature: freshDefault.temperature ?? 0.7,
    }));
    setTestResult(null);
  }

  async function handleTestConnection() {
    setIsTesting(true);
    setTestResult(null);
    try {
      const res = await testConnection(form);
      setTestResult(res);
    } catch (err) {
      setTestResult({
        success: false,
        message: err instanceof Error ? err.message : "Unknown connection error",
      });
    } finally {
      setIsTesting(false);
    }
  }

  async function handleSave() {
    setIsSaving(true);
    try {
      await saveConfig(form);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 2500);
    } finally {
      setIsSaving(false);
    }
  }

  function handleReset() {
    const defaults = getDefaultAiConfig(form.providerId);
    setForm(defaults);
    setTestResult(null);
  }

  return (
    <section className="rounded-2xl border bg-card p-5 shadow-xs sm:p-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Bot className="size-4 text-primary" aria-hidden="true" />
            <h2 className="text-base font-semibold">AI Game Master &amp; BYOK Settings</h2>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Configure how LifeRPG decomposes quests and delivers coaching debriefs. Connect your personal API key or run completely offline.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start">
          <Badge
            variant={form.providerId === "mock" ? "secondary" : "default"}
            className="capitalize"
          >
            {form.providerId === "mock" ? "Offline Simulator" : form.providerId}
          </Badge>
          {form.enabled ? (
            <Badge variant="outline" className="text-emerald-600 dark:text-emerald-400">
              Active
            </Badge>
          ) : (
            <Badge variant="outline" className="text-muted-foreground">
              Disabled
            </Badge>
          )}
        </div>
      </div>

      {/* Provider Selector Cards */}
      <div className="mt-5 space-y-2">
        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          Select AI Engine
        </label>
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {PROVIDER_OPTIONS.map((provider) => {
            const isSelected = form.providerId === provider.id;
            return (
              <button
                key={provider.id}
                type="button"
                onClick={() => handleProviderSelect(provider.id)}
                className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition ${
                  isSelected
                    ? "border-primary bg-primary/5 ring-1 ring-primary/40 shadow-xs"
                    : "bg-background/60 hover:border-primary/30 hover:bg-accent/40"
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <span className="text-sm font-semibold text-foreground">
                    {provider.label}
                  </span>
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[0.65rem] font-medium ${
                      isSelected
                        ? "bg-primary text-primary-foreground font-semibold"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {provider.badge}
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-muted-foreground line-clamp-2">
                  {provider.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Provider Details Form */}
      {form.providerId !== "mock" ? (
        <div className="mt-6 space-y-4 rounded-xl border bg-background/50 p-4">
          {/* API Key */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="ai-api-key"
                className="flex items-center gap-1.5 text-xs font-semibold text-foreground"
              >
                <Key className="size-3.5 text-primary" />
                API Key (BYOK)
              </label>
              <span className="text-[0.68rem] text-muted-foreground">
                Never sent to any third party server
              </span>
            </div>
            <div className="relative">
              <input
                id="ai-api-key"
                type={showKey ? "text" : "password"}
                value={form.apiKey}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, apiKey: e.target.value }))
                }
                placeholder={`Enter your ${activeProviderMeta.label} API key...`}
                className="w-full rounded-lg border bg-background px-3 py-2 pr-10 text-sm font-mono placeholder:text-muted-foreground/50 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                aria-label={showKey ? "Hide API Key" : "Show API Key"}
              >
                {showKey ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
          </div>

          {/* Model Name & Presets */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="ai-model-name"
                className="flex items-center gap-1.5 text-xs font-semibold text-foreground"
              >
                <Sparkles className="size-3.5 text-primary" />
                Model Identifier
              </label>
              <div className="flex items-center gap-1.5">
                {activeProviderMeta.presets.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, model: preset }))}
                    className={`rounded-md border px-2 py-0.5 text-[0.68rem] transition ${
                      form.model === preset
                        ? "border-primary bg-primary/10 text-primary font-semibold"
                        : "bg-muted/50 text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>
            <input
              id="ai-model-name"
              type="text"
              value={form.model}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, model: e.target.value }))
              }
              placeholder="e.g. gpt-4o-mini"
              className="w-full rounded-lg border bg-background px-3 py-2 text-sm font-mono placeholder:text-muted-foreground/50 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          {/* Base URL */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="ai-base-url"
                className="flex items-center gap-1.5 text-xs font-semibold text-foreground"
              >
                <Globe className="size-3.5 text-primary" />
                API Endpoint Base URL
              </label>
              <span className="text-[0.68rem] text-muted-foreground">
                Optional custom endpoint or proxy
              </span>
            </div>
            <input
              id="ai-base-url"
              type="text"
              value={form.baseUrl ?? ""}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, baseUrl: e.target.value }))
              }
              placeholder={activeProviderMeta.defaultBaseUrl || "https://api.example.com/v1"}
              className="w-full rounded-lg border bg-background px-3 py-2 text-sm font-mono placeholder:text-muted-foreground/50 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
        </div>
      ) : (
        <div className="mt-4 rounded-xl border border-primary/20 bg-primary/5 p-4 text-xs text-foreground/80">
          <div className="flex items-center gap-2 font-semibold text-primary">
            <Zap className="size-4" />
            <span>Zero-Setup Offline Game Master</span>
          </div>
          <p className="mt-1 text-muted-foreground">
            The offline simulator generates smart, goal-decomposed quests and progression advice directly in your browser using local game rules and heuristics. No account or network connection needed.
          </p>
        </div>
      )}

      {/* Connection Test & Feedback */}
      {testResult ? (
        <div
          role="status"
          className={`mt-4 flex items-center justify-between rounded-xl border p-3 text-xs ${
            testResult.success
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200"
              : "border-destructive/30 bg-destructive/10 text-destructive dark:text-red-300"
          }`}
        >
          <div className="flex items-center gap-2">
            <span
              className={`size-2 rounded-full ${
                testResult.success ? "bg-emerald-500 animate-pulse" : "bg-destructive"
              }`}
            />
            <span>{testResult.message}</span>
          </div>
          {testResult.latencyMs !== undefined ? (
            <span className="font-mono font-bold">
              {testResult.latencyMs}ms
            </span>
          ) : null}
        </div>
      ) : null}

      {/* BYOK Privacy Callout */}
      <div className="mt-5 flex items-start gap-2.5 rounded-xl border bg-muted/40 p-3 text-xs text-muted-foreground">
        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />
        <p>
          <strong>Privacy Sandbox:</strong> Your API key is stored strictly within your browser&apos;s local IndexedDB vault. It is never transmitted to our servers and is automatically excluded from exported backup JSON files.
        </p>
      </div>

      {/* Action Buttons */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 pt-2">
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleTestConnection}
            disabled={isTesting}
            className="gap-1.5"
          >
            <Zap className={`size-3.5 ${isTesting ? "animate-spin" : "text-primary"}`} />
            {isTesting ? "Testing..." : "Test Connection"}
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleReset}
            className="gap-1 text-muted-foreground hover:text-foreground"
          >
            <RotateCcw className="size-3.5" />
            Reset
          </Button>
        </div>

        <Button
          type="button"
          onClick={handleSave}
          disabled={isSaving}
          className="gap-1.5"
        >
          {savedSuccess ? (
            <>
              <Check className="size-4 text-emerald-400" />
              <span>Config Saved!</span>
            </>
          ) : (
            <>
              <Bot className="size-4" />
              <span>{isSaving ? "Saving..." : "Save AI Engine"}</span>
            </>
          )}
        </Button>
      </div>
    </section>
  );
}

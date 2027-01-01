"use client";

import { useState } from "react";
import { Check, Dices, Lock, RotateCcw, Sparkles, Trophy } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { AvatarConfig } from "@/types/journey";
import { ModularAvatar } from "./avatar-renderer";
import {
  ACCESSORY_STYLES,
  BACKGROUND_STYLES,
  EYE_STYLES,
  HAIR_COLORS,
  HAIR_STYLES,
  OUTFIT_COLORS,
  OUTFIT_STYLES,
  SKIN_TONES,
  defaultAvatarConfig,
  getRandomAvatarConfig,
} from "./avatar-types";

export interface AvatarCreatorProps {
  value?: AvatarConfig | null;
  onChange: (config: AvatarConfig) => void;
  className?: string;
  unlockedRewardIds?: string[];
}

type TabType = "appearance" | "hair" | "face" | "outfit" | "accessories";

export function AvatarCreator({
  value,
  onChange,
  className = "",
  unlockedRewardIds = [],
}: AvatarCreatorProps) {
  const current = value || defaultAvatarConfig;
  const [activeTab, setActiveTab] = useState<TabType>("appearance");
  const [lockedHint, setLockedHint] = useState<string | null>(null);

  function updateConfig(updates: Partial<AvatarConfig>) {
    onChange({
      ...current,
      ...updates,
    });
  }

  function handleRandomize() {
    onChange(getRandomAvatarConfig(unlockedRewardIds));
  }

  function handleReset() {
    onChange(defaultAvatarConfig);
  }

  return (
    <div
      className={`grid gap-6 rounded-2xl border bg-card p-5 sm:p-6 lg:grid-cols-[240px_1fr] ${className}`}
    >
      {/* Left Column: Live Chibi Character Preview */}
      <div className="flex flex-col items-center justify-between rounded-xl border bg-background/60 p-5 text-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border bg-accent/60 px-2.5 py-1 text-[0.68rem] font-semibold text-accent-foreground">
            <Sparkles className="size-3 text-primary" aria-hidden="true" />
            Character Preview
          </span>
          <div className="mt-4 flex items-center justify-center">
            <div className="rounded-2xl border bg-card p-3 shadow-xs transition-transform hover:scale-[1.02]">
              <ModularAvatar config={current} size={168} />
            </div>
          </div>
        </div>

        {/* Quick action buttons: Randomize & Reset */}
        <div className="mt-6 flex w-full flex-col gap-2">
          <Button
            type="button"
            variant="default"
            size="sm"
            onClick={handleRandomize}
            className="w-full gap-2 text-xs font-semibold"
          >
            <Dices className="size-4" aria-hidden="true" />
            Randomize Character
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleReset}
            className="w-full gap-2 text-xs text-muted-foreground hover:text-foreground"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            Reset to Default
          </Button>
        </div>
      </div>

      {/* Right Column: Customization Tabs and Controls */}
      <div className="flex flex-col">
        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 border-b pb-3 text-xs font-medium">
          {(
            [
              { id: "appearance", label: "Skin & Aura" },
              { id: "hair", label: "Hairstyle" },
              { id: "face", label: "Expression" },
              { id: "outfit", label: "Outfit" },
              { id: "accessories", label: "Accessories" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-lg px-3 py-1.5 transition-colors ${
                activeTab === tab.id
                  ? "bg-accent text-accent-foreground font-semibold"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab 1: Appearance (Skin tone & Aura) */}
        {activeTab === "appearance" && (
          <div className="mt-5 space-y-6">
            <div>
              <label className="text-xs font-semibold text-foreground">
                Skin Tone
              </label>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {SKIN_TONES.map((tone) => {
                  const selected = current.skinTone === tone.id;
                  return (
                    <button
                      key={tone.id}
                      type="button"
                      onClick={() => updateConfig({ skinTone: tone.id })}
                      className={`group flex items-center gap-2 rounded-xl border p-2 text-xs transition ${
                        selected
                          ? "border-primary bg-accent/60 font-semibold"
                          : "bg-card hover:border-primary/40"
                      }`}
                    >
                      <span
                        className="size-5 rounded-full border border-black/10 shadow-2xs"
                        style={{ backgroundColor: tone.color }}
                      />
                      <span>{tone.name}</span>
                      {selected && <Check className="size-3.5 text-primary ml-1" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-foreground">
                Backdrop Aura
              </label>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {BACKGROUND_STYLES.map((bg) => {
                  const selected = current.background === bg.id;
                  return (
                    <button
                      key={bg.id}
                      type="button"
                      onClick={() => updateConfig({ background: bg.id })}
                      className={`flex items-center gap-2 rounded-xl border p-2 text-xs transition ${
                        selected
                          ? "border-primary bg-accent/60 font-semibold"
                          : "bg-card hover:border-primary/40"
                      }`}
                    >
                      <span
                        className="size-5 rounded-full border border-black/10 shadow-2xs"
                        style={{ backgroundColor: bg.color }}
                      />
                      <span>{bg.name}</span>
                      {selected && <Check className="size-3.5 text-primary ml-1" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Hair (Style & Color) */}
        {activeTab === "hair" && (
          <div className="mt-5 space-y-6">
            <div>
              <label className="text-xs font-semibold text-foreground">
                Hair Style
              </label>
              <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {HAIR_STYLES.map((style) => {
                  const selected = current.hairStyle === style.id;
                  return (
                    <button
                      key={style.id}
                      type="button"
                      onClick={() => updateConfig({ hairStyle: style.id })}
                      className={`flex flex-col justify-between rounded-xl border p-3 text-left transition ${
                        selected
                          ? "border-primary bg-accent/60 ring-1 ring-primary/20"
                          : "bg-card hover:border-primary/40"
                      }`}
                    >
                      <span className="text-xs font-semibold text-foreground">
                        {style.name}
                      </span>
                      {style.description && (
                        <span className="mt-1 text-[0.65rem] text-muted-foreground line-clamp-1">
                          {style.description}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-foreground">
                Hair Color
              </label>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {HAIR_COLORS.map((color) => {
                  const selected =
                    (current.hairColor || "").toLowerCase() ===
                    color.color.toLowerCase();
                  return (
                    <button
                      key={color.id}
                      type="button"
                      title={color.name}
                      onClick={() => updateConfig({ hairColor: color.color })}
                      className={`relative size-8 rounded-full border border-black/10 transition-transform ${
                        selected
                          ? "ring-2 ring-primary ring-offset-2 scale-110"
                          : "hover:scale-105"
                      }`}
                      style={{ backgroundColor: color.color }}
                    >
                      {selected && (
                        <Check className="size-3.5 text-white absolute inset-0 m-auto drop-shadow-sm" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Face (Eyes / Expression) */}
        {activeTab === "face" && (
          <div className="mt-5 space-y-4">
            <label className="text-xs font-semibold text-foreground">
              Eyes &amp; Personality
            </label>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {EYE_STYLES.map((eye) => {
                const selected = current.eyes === eye.id;
                return (
                  <button
                    key={eye.id}
                    type="button"
                    onClick={() => updateConfig({ eyes: eye.id })}
                    className={`flex flex-col justify-between rounded-xl border p-3.5 text-left transition ${
                      selected
                        ? "border-primary bg-accent/60 ring-1 ring-primary/20"
                        : "bg-card hover:border-primary/40"
                    }`}
                  >
                    <span className="text-xs font-semibold text-foreground">
                      {eye.name}
                    </span>
                    {eye.description && (
                      <span className="mt-1 text-[0.65rem] text-muted-foreground">
                        {eye.description}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab 4: Outfit (Style & Color) */}
        {activeTab === "outfit" && (
          <div className="mt-5 space-y-6">
            <div>
              <label className="text-xs font-semibold text-foreground">
                Outfit Style
              </label>
              <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {OUTFIT_STYLES.map((outfit) => {
                  const selected = current.outfit === outfit.id;
                  return (
                    <button
                      key={outfit.id}
                      type="button"
                      onClick={() => updateConfig({ outfit: outfit.id })}
                      className={`flex flex-col justify-between rounded-xl border p-3 text-left transition ${
                        selected
                          ? "border-primary bg-accent/60 ring-1 ring-primary/20"
                          : "bg-card hover:border-primary/40"
                      }`}
                    >
                      <span className="text-xs font-semibold text-foreground">
                        {outfit.name}
                      </span>
                      {outfit.description && (
                        <span className="mt-1 text-[0.65rem] text-muted-foreground line-clamp-1">
                          {outfit.description}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-foreground">
                Outfit Palette
              </label>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {OUTFIT_COLORS.map((color) => {
                  const selected =
                    (current.outfitColor || "").toLowerCase() ===
                    color.color.toLowerCase();
                  return (
                    <button
                      key={color.id}
                      type="button"
                      title={color.name}
                      onClick={() => updateConfig({ outfitColor: color.color })}
                      className={`relative size-8 rounded-full border border-black/10 transition-transform ${
                        selected
                          ? "ring-2 ring-primary ring-offset-2 scale-110"
                          : "hover:scale-105"
                      }`}
                      style={{ backgroundColor: color.color }}
                    >
                      {selected && (
                        <Check className="size-3.5 text-white absolute inset-0 m-auto drop-shadow-sm" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Tab 5: Accessories */}
        {activeTab === "accessories" && (
          <div className="mt-5 space-y-5">
            {lockedHint && (
              <div className="flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2 text-xs font-medium text-amber-700 dark:text-amber-300 animate-in fade-in-0">
                <Lock className="size-3.5 shrink-0" aria-hidden="true" />
                <span>{lockedHint}</span>
              </div>
            )}

            <div>
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-foreground">
                  Basic Accessories
                </label>
                <span className="text-[0.65rem] text-muted-foreground">Standard adventurer gear</span>
              </div>
              <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {ACCESSORY_STYLES.filter((a) => !a.isAchievementReward).map((acc) => {
                  const selected = (current.accessory || "none") === acc.id;
                  return (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => {
                        setLockedHint(null);
                        updateConfig({ accessory: acc.id });
                      }}
                      className={`flex items-center justify-between rounded-xl border p-3 text-left transition ${
                        selected
                          ? "border-primary bg-accent/60 ring-1 ring-primary/20 font-semibold"
                          : "bg-card hover:border-primary/40"
                      }`}
                    >
                      <span className="text-xs text-foreground">{acc.name}</span>
                      {selected && <Check className="size-3.5 text-primary" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t pt-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <Trophy className="size-3.5 text-amber-500" aria-hidden="true" />
                  <label className="text-xs font-bold text-foreground">
                    Legendary Achievement Wardrobe
                  </label>
                </div>
                <span className="text-[0.65rem] text-muted-foreground">
                  Unlocked via Quests & Milestones
                </span>
              </div>

              <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {ACCESSORY_STYLES.filter((a) => a.isAchievementReward).map((acc) => {
                  const isUnlocked = unlockedRewardIds.includes(acc.id);
                  const selected = (current.accessory || "none") === acc.id;

                  return (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => {
                        if (!isUnlocked) {
                          setLockedHint(`🔒 Locked: ${acc.unlockRequirement} to unlock ${acc.name}!`);
                          return;
                        }
                        setLockedHint(null);
                        updateConfig({ accessory: acc.id });
                      }}
                      className={`flex flex-col justify-between rounded-xl border p-3 text-left transition ${
                        selected
                          ? "border-amber-500 bg-amber-500/10 ring-1 ring-amber-500/30 font-semibold"
                          : isUnlocked
                          ? "border-border/80 bg-card hover:border-amber-500/50"
                          : "border-border/50 bg-muted/40 opacity-75 hover:border-border"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-semibold text-foreground">
                              {acc.name}
                            </span>
                            {isUnlocked ? (
                              <span className="rounded-full bg-amber-500/20 px-1.5 py-0.5 text-[0.6rem] font-bold text-amber-600 dark:text-amber-400">
                                Unlocked
                              </span>
                            ) : (
                              <Lock className="size-3 text-muted-foreground" aria-hidden="true" />
                            )}
                          </div>
                          {acc.description && (
                            <p className="mt-0.5 text-[0.65rem] text-muted-foreground line-clamp-1">
                              {acc.description}
                            </p>
                          )}
                        </div>

                        {selected && <Check className="size-4 shrink-0 text-amber-500" />}
                      </div>

                      <div className="mt-2 flex items-center justify-between text-[0.65rem]">
                        <span className={`font-medium ${isUnlocked ? "text-amber-600 dark:text-amber-400" : "text-muted-foreground"}`}>
                          {acc.badge || acc.unlockRequirement}
                        </span>
                        {!isUnlocked && (
                          <span className="text-[0.6rem] text-muted-foreground">
                            Click to inspect
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Bot,
  Check,
  Clock,
  ExternalLink,
  Plus,
  RefreshCw,
  Sparkles,
  X,
  Zap,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAi } from "@/hooks/use-ai";
import type { QuestSuggestionResult } from "@/types/ai";
import type { Goal, Quest, Skill } from "@/types/journey";

export interface SuggestedQuestItem {
  id: string;
  title: string;
  description: string;
  estimatedMinutes: number;
  xpReward: number;
  suggestedSkillName?: string;
  suggestedGoalTitle?: string;
  selected: boolean;
}

export interface AiQuestGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddQuests: (
    quests: Array<{
      title: string;
      description: string;
      estimatedMinutes: number;
      xpReward: number;
      skillId?: string;
      goalId?: string;
    }>,
  ) => Promise<void> | void;
  activeGoals: Goal[];
  skills: Skill[];
  currentLevel: number;
  recentTasks: Quest[];
  isDemo?: boolean;
}

export function AiQuestGeneratorModal(props: AiQuestGeneratorModalProps) {
  if (!props.isOpen) return null;
  return <AiQuestGeneratorDialog key={props.isOpen ? "open" : "closed"} {...props} />;
}

function AiQuestGeneratorDialog({
  onClose,
  onAddQuests,
  activeGoals,
  skills,
  currentLevel,
  recentTasks,
  isDemo = false,
}: AiQuestGeneratorModalProps) {
  const { config, suggestDailyQuests } = useAi(!isDemo);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [coachTip, setCoachTip] = useState<string>("");
  const [suggestedQuests, setSuggestedQuests] = useState<SuggestedQuestItem[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const result = await suggestDailyQuests({
          currentLevel,
          activeGoals,
          skills,
          recentTasks,
        });
        if (!cancelled) {
          setCoachTip(result.coachTip);
          setSuggestedQuests(
            result.quests.map((q, idx) => ({
              ...q,
              id: `suggested-${Date.now()}-${idx}`,
              selected: true,
            })),
          );
        }
      } catch (err) {
        if (!cancelled) {
          setErrorMessage(
            err instanceof Error ? err.message : "Failed to summon AI quests.",
          );
        }
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [suggestDailyQuests, currentLevel, activeGoals, skills, recentTasks]);

  async function handleGenerate() {
    setIsGenerating(true);
    setErrorMessage(null);

    try {
      const result: QuestSuggestionResult = await suggestDailyQuests({
        currentLevel,
        activeGoals,
        skills,
        recentTasks,
      });

      setCoachTip(result.coachTip);
      setSuggestedQuests(
        result.quests.map((q, idx) => ({
          ...q,
          id: `suggested-${Date.now()}-${idx}`,
          selected: true,
        })),
      );
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to summon AI quests.",
      );
    } finally {
      setIsGenerating(false);
    }
  }

  function toggleQuestSelection(id: string) {
    setSuggestedQuests((prev) =>
      prev.map((q) => (q.id === id ? { ...q, selected: !q.selected } : q)),
    );
  }

  const selectedCount = suggestedQuests.filter((q) => q.selected).length;
  const totalXpSelected = suggestedQuests
    .filter((q) => q.selected)
    .reduce((sum, q) => sum + q.xpReward, 0);

  async function handleAddSelected() {
    const toAdd = suggestedQuests.filter((q) => q.selected);
    if (toAdd.length === 0) return;

    setIsAdding(true);
    try {
      const formatted = toAdd.map((q) => {
        // Map skill name to real skill id if possible
        const matchedSkill = skills.find(
          (s) =>
            q.suggestedSkillName &&
            s.name.toLowerCase().includes(q.suggestedSkillName.toLowerCase()),
        );

        // Map goal title to real goal id if possible
        const matchedGoal = activeGoals.find(
          (g) =>
            q.suggestedGoalTitle &&
            g.title.toLowerCase().includes(q.suggestedGoalTitle.toLowerCase()),
        );

        return {
          title: q.title,
          description: q.description,
          estimatedMinutes: q.estimatedMinutes,
          xpReward: q.xpReward,
          skillId: matchedSkill?.id,
          goalId: matchedGoal?.id || activeGoals[0]?.id,
        };
      });

      await onAddQuests(formatted);
      onClose();
    } finally {
      setIsAdding(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-background/80 backdrop-blur-xs transition-opacity"
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border bg-card p-6 shadow-2xl animate-in fade-in-0 zoom-in-95">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
              <Bot className="size-5" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2 id="ai-modal-title" className="text-lg font-semibold">
                  AI Quest Generator
                </h2>
                <Badge
                  variant={config.providerId === "mock" ? "secondary" : "default"}
                  className="text-[0.65rem] capitalize"
                >
                  {config.providerId === "mock"
                    ? "Offline Simulator"
                    : `${config.providerId} (${config.model})`}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">
                Tactical daily objectives tailored to level up your lowest-progress skills
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground"
            aria-label="Close dialog"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Engine Switch Notice */}
        <div className="mt-4 flex items-center justify-between rounded-xl border bg-muted/30 px-3.5 py-2 text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <Sparkles className="size-3.5 text-primary" />
            <span>
              Engine:{" "}
              <strong>
                {config.providerId === "mock"
                  ? "Offline Heuristics (Local)"
                  : `${config.providerId} (${config.model})`}
              </strong>
            </span>
          </div>

          <Link
            href="/settings"
            onClick={onClose}
            className="flex items-center gap-1 text-primary hover:underline font-medium"
          >
            <span>Change Engine</span>
            <ExternalLink className="size-3" />
          </Link>
        </div>

        {/* Coach Tip */}
        {coachTip ? (
          <div className="mt-4 rounded-xl border border-primary/20 bg-primary/5 p-3.5 text-xs text-foreground/90">
            <div className="flex items-center gap-2 font-semibold text-primary">
              <Zap className="size-4" />
              <span>Game Master Intel</span>
            </div>
            <p className="mt-1 leading-relaxed text-muted-foreground">
              {coachTip}
            </p>
          </div>
        ) : null}

        {/* Error Notice */}
        {errorMessage ? (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive dark:text-red-300"
          >
            {errorMessage}
          </div>
        ) : null}

        {/* Loading State */}
        {isGenerating || (suggestedQuests.length === 0 && !errorMessage) ? (
          <div className="my-10 flex flex-col items-center justify-center gap-3 text-center">
            <RefreshCw className="size-6 animate-spin text-primary" />
            <p className="text-sm font-medium text-muted-foreground">
              Consulting AI Game Master &amp; decomposing objectives...
            </p>
          </div>
        ) : (
          /* Quests Checklist */
          <div className="mt-5 space-y-3">
            {suggestedQuests.map((quest) => (
              <div
                key={quest.id}
                onClick={() => toggleQuestSelection(quest.id)}
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                  quest.selected
                    ? "border-primary/50 bg-primary/5 ring-1 ring-primary/20"
                    : "border-border/60 bg-background/50 opacity-60 hover:opacity-100"
                }`}
              >
                <div className="mt-0.5">
                  <span
                    className={`grid size-5 place-items-center rounded-md border transition ${
                      quest.selected
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-muted-foreground/30 bg-background"
                    }`}
                  >
                    {quest.selected ? <Check className="size-3.5" /> : null}
                  </span>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-foreground">
                      {quest.title}
                    </h3>
                    <div className="flex items-center gap-1.5 font-mono text-xs">
                      <span className="flex items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-muted-foreground">
                        <Clock className="size-3" />
                        {quest.estimatedMinutes}m
                      </span>
                      <span className="rounded-md bg-primary/15 px-2 py-0.5 font-bold text-primary">
                        +{quest.xpReward} XP
                      </span>
                    </div>
                  </div>

                  <p className="mt-1 text-xs text-muted-foreground">
                    {quest.description}
                  </p>

                  {quest.suggestedSkillName ? (
                    <div className="mt-2 flex items-center gap-1.5">
                      <Badge variant="outline" className="text-[0.65rem]">
                        🎯 {quest.suggestedSkillName}
                      </Badge>
                    </div>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Modal Actions */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleGenerate}
            disabled={isGenerating}
            className="gap-1.5 text-xs"
          >
            <RefreshCw
              className={`size-3.5 ${isGenerating ? "animate-spin" : ""}`}
            />
            Regenerate Quests
          </Button>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="text-xs"
            >
              Cancel
            </Button>

            <Button
              type="button"
              size="sm"
              onClick={handleAddSelected}
              disabled={selectedCount === 0 || isAdding || isGenerating}
              className="gap-1.5 text-xs"
            >
              {isAdding ? (
                <>
                  <RefreshCw className="size-3.5 animate-spin" />
                  Adding...
                </>
              ) : (
                <>
                  <Plus className="size-3.5" />
                  Add {selectedCount} Quests (+{totalXpSelected} XP)
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

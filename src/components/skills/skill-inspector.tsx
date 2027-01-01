"use client";

import { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Edit2,
  GitBranch,
  ListTodo,
  Plus,
  Sparkles,
  Trash2,
  Trophy,
  Waypoints,
  X,
  Zap,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Quest, Skill } from "@/types/journey";

export interface SkillInspectorProps {
  skill: Skill | null;
  parentSkill: Skill | null;
  childSkills: Skill[];
  relatedQuests: Quest[];
  onClose: () => void;
  onUpdateProgress: (id: string, progress: number) => Promise<void> | void;
  onLevelUp: (id: string) => Promise<void> | void;
  onToggleMastered: (id: string) => Promise<void> | void;
  onEdit: (skill: Skill) => void;
  onAddSubSkill: (parentSkill: Skill) => void;
  onDelete: (id: string) => Promise<void> | void;
  onSelectSkill: (skill: Skill) => void;
}

export function SkillInspector({
  skill,
  parentSkill,
  childSkills,
  relatedQuests,
  onClose,
  onUpdateProgress,
  onLevelUp,
  onToggleMastered,
  onEdit,
  onAddSubSkill,
  onDelete,
  onSelectSkill,
}: SkillInspectorProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (!skill) {
    return (
      <aside className="hidden h-full w-80 shrink-0 flex-col items-center justify-center rounded-2xl border bg-card p-6 text-center text-muted-foreground lg:flex xl:w-96">
        <Waypoints className="size-12 stroke-[1.25] text-muted-foreground/40 mb-3" />
        <h3 className="text-sm font-semibold text-foreground">Select a Skill</h3>
        <p className="mt-1 text-xs text-muted-foreground max-w-[200px]">
          Click any skill node on the canvas to inspect masteries, boost progress, or branch sub-skills.
        </p>
      </aside>
    );
  }

  const isMastered = skill.status === "mastered" || skill.progress >= 100 || skill.level >= 5;

  async function handleDelete() {
    if (!skill) return;
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    setIsDeleting(true);
    try {
      await onDelete(skill.id);
      onClose();
    } finally {
      setIsDeleting(false);
      setConfirmDelete(false);
    }
  }

  return (
    <aside
      aria-label={`Skill details for ${skill.name}`}
      className="flex h-full w-full flex-col rounded-2xl border bg-card p-5 shadow-sm overflow-y-auto lg:w-80 xl:w-96"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 border-b pb-4">
        <div className="flex items-center gap-2.5">
          <span
            className={cn(
              "grid size-10 place-items-center rounded-xl",
              isMastered
                ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                : "bg-accent text-accent-foreground",
            )}
          >
            {isMastered ? (
              <Trophy className="size-5 text-amber-500" />
            ) : (
              <Sparkles className="size-5 text-primary" />
            )}
          </span>
          <div>
            <div className="flex items-center gap-1.5">
              <span
                className={cn(
                  "rounded-md px-1.5 py-0.5 text-[0.7rem] font-bold uppercase tracking-wider",
                  isMastered
                    ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                    : "bg-primary/15 text-primary",
                )}
              >
                Lv.{skill.level}
              </span>
              <span className="text-xs text-muted-foreground capitalize">
                {skill.status}
              </span>
            </div>
            <h3 className="text-base font-bold text-foreground mt-0.5">{skill.name}</h3>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1 text-muted-foreground transition hover:bg-muted hover:text-foreground"
          aria-label="Close skill inspector"
        >
          <X className="size-4" />
        </button>
      </div>

      {/* Description & Category */}
      <div className="mt-4 space-y-2 text-xs">
        {skill.category && (
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <span className="font-medium text-foreground">Category:</span>
            <span className="rounded bg-muted px-2 py-0.5 font-mono">{skill.category}</span>
          </div>
        )}
        <p className="text-muted-foreground leading-relaxed">
          {skill.description || "No description provided for this skill yet."}
        </p>
      </div>

      {/* Mastery & Progress Boost */}
      <div className="mt-5 rounded-xl border bg-muted/40 p-3.5 space-y-3">
        <div className="flex items-center justify-between text-xs font-semibold">
          <span className="text-foreground">Mastery Level {skill.level}</span>
          <span className="font-mono text-primary font-bold">{skill.progress}% EXP</span>
        </div>

        <div className="h-2 w-full overflow-hidden rounded-full bg-background border">
          <div
            className={cn(
              "h-full rounded-full transition-all duration-300",
              isMastered ? "bg-amber-500" : "bg-primary",
            )}
            style={{ width: `${Math.min(100, Math.max(0, skill.progress))}%` }}
          />
        </div>

        {/* Quick action buttons */}
        <div className="grid grid-cols-3 gap-1.5 pt-1">
          <button
            type="button"
            onClick={() => onUpdateProgress(skill.id, Math.min(100, skill.progress + 10))}
            className="flex items-center justify-center gap-1 rounded-lg border bg-card py-1.5 text-xs font-medium text-foreground shadow-2xs transition hover:border-primary/50 hover:bg-accent hover:text-accent-foreground"
          >
            <Zap className="size-3 text-primary" />
            +10%
          </button>
          <button
            type="button"
            onClick={() => onUpdateProgress(skill.id, Math.min(100, skill.progress + 25))}
            className="flex items-center justify-center gap-1 rounded-lg border bg-card py-1.5 text-xs font-medium text-foreground shadow-2xs transition hover:border-primary/50 hover:bg-accent hover:text-accent-foreground"
          >
            <Zap className="size-3 text-primary" />
            +25%
          </button>
          <button
            type="button"
            onClick={() => onLevelUp(skill.id)}
            className="flex items-center justify-center gap-1 rounded-lg border bg-primary/10 text-primary py-1.5 text-xs font-semibold shadow-2xs transition hover:bg-primary/20"
          >
            <Sparkles className="size-3" />
            Lv.+1
          </button>
        </div>

        <button
          type="button"
          onClick={() => onToggleMastered(skill.id)}
          className="flex w-full items-center justify-center gap-1.5 rounded-lg border bg-card py-1.5 text-xs font-medium text-foreground transition hover:bg-muted"
        >
          {isMastered ? (
            <>
              <CheckCircle2 className="size-3.5 text-amber-500" />
              <span>Mark as In Progress</span>
            </>
          ) : (
            <>
              <Trophy className="size-3.5 text-amber-500" />
              <span>Mark as Mastered (100%)</span>
            </>
          )}
        </button>
      </div>

      {/* Tree Hierarchy */}
      <div className="mt-5 space-y-3">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
          <GitBranch className="size-3.5" />
          Skill Hierarchy
        </h4>

        {/* Parent Skill */}
        {parentSkill ? (
          <div className="rounded-lg border bg-muted/20 p-2.5">
            <span className="text-[0.65rem] font-medium text-muted-foreground">Branched from:</span>
            <button
              type="button"
              onClick={() => onSelectSkill(parentSkill)}
              className="mt-1 flex w-full items-center justify-between rounded-md p-1 text-left text-xs font-medium text-foreground transition hover:bg-muted"
            >
              <span>{parentSkill.name} (Lv.{parentSkill.level})</span>
              <ArrowRight className="size-3 text-muted-foreground" />
            </button>
          </div>
        ) : (
          <div className="rounded-lg border border-dashed p-2 text-center text-xs text-muted-foreground">
            Root Skill Pillar
          </div>
        )}

        {/* Sub-Skills */}
        <div>
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-foreground">
              Sub-Skills ({childSkills.length})
            </span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onAddSubSkill(skill)}
              className="h-6 px-1.5 text-[0.7rem] text-primary hover:text-primary"
            >
              <Plus className="size-3 mr-0.5" />
              Add Sub-Skill
            </Button>
          </div>

          {childSkills.length > 0 ? (
            <div className="mt-2 space-y-1">
              {childSkills.map((child) => (
                <button
                  key={child.id}
                  type="button"
                  onClick={() => onSelectSkill(child)}
                  className="flex w-full items-center justify-between rounded-lg border bg-card px-2.5 py-1.5 text-left text-xs transition hover:border-primary/50 hover:bg-muted/40"
                >
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-[0.65rem] text-primary">Lv.{child.level}</span>
                    <span className="font-medium text-foreground truncate max-w-[140px]">
                      {child.name}
                    </span>
                  </div>
                  <ChevronRight className="size-3 text-muted-foreground" />
                </button>
              ))}
            </div>
          ) : (
            <p className="mt-1.5 text-[0.7rem] text-muted-foreground italic">
              No sub-skills branched yet.
            </p>
          )}
        </div>
      </div>

      {/* Associated Quests */}
      {relatedQuests.length > 0 && (
        <div className="mt-5 border-t pt-4 space-y-2">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
            <ListTodo className="size-3.5" />
            Associated Quests
          </h4>
          <div className="space-y-1.5">
            {relatedQuests.slice(0, 3).map((quest) => (
              <div
                key={quest.id}
                className="rounded-lg border bg-muted/20 px-2.5 py-1.5 text-xs"
              >
                <div className="font-medium text-foreground truncate">{quest.title}</div>
                <div className="flex items-center gap-2 mt-0.5 text-[0.65rem] text-muted-foreground">
                  <span>+{quest.xpReward} XP</span>
                  <span>{quest.estimatedMinutes}m</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Actions Footer */}
      <div className="mt-auto border-t pt-4 space-y-2">
        <div className="grid grid-cols-2 gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onEdit(skill)}
            className="w-full text-xs"
          >
            <Edit2 className="size-3 mr-1" />
            Edit
          </Button>

          <Button
            type="button"
            variant="destructive"
            size="sm"
            disabled={isDeleting}
            onClick={handleDelete}
            className={cn(
              "w-full text-xs transition",
              confirmDelete ? "bg-danger hover:bg-danger/90 text-white" : "variant-outline",
            )}
          >
            <Trash2 className="size-3 mr-1" />
            {confirmDelete ? "Confirm Delete?" : "Delete"}
          </Button>
        </div>

        {confirmDelete && (
          <p className="text-[0.65rem] text-danger text-center animate-in fade-in-0">
            Child sub-skills will become independent root pillars.
          </p>
        )}
      </div>
    </aside>
  );
}

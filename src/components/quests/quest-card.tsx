"use client";

import { useState } from "react";
import {
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Flag,
  MoreVertical,
  Play,
  Pencil,
  Trash2,
  Waypoints,
  Zap,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import type { Goal, Quest, Skill } from "@/types/journey";

interface QuestCardProps {
  quest: Quest;
  linkedGoal?: Goal | null;
  linkedSkill?: Skill | null;
  onComplete: (quest: Quest) => void | Promise<void>;
  onUpdateStatus: (id: string, status: Quest["status"]) => void | Promise<void>;
  onEdit: (quest: Quest) => void;
  onDelete: (id: string) => void | Promise<void>;
}

export function QuestCard({
  quest,
  linkedGoal,
  linkedSkill,
  onComplete,
  onUpdateStatus,
  onEdit,
  onDelete,
}: QuestCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);

  const isDone = quest.status === "completed";
  const isInProgress = quest.status === "in_progress";

  async function handleCompleteClick() {
    if (isDone || isCompleting) return;
    setIsCompleting(true);
    try {
      await onComplete(quest);
    } finally {
      setIsCompleting(false);
    }
  }

  return (
    <article
      className={`group relative rounded-2xl border p-4.5 transition-all duration-200 sm:p-5 ${
        isDone
          ? "border-muted bg-muted/20 opacity-80"
          : isInProgress
            ? "border-primary/40 bg-card shadow-sm hover:border-primary/60"
            : "border-border bg-card shadow-xs hover:border-primary/30 hover:shadow-sm"
      }`}
    >
      <div className="flex items-start gap-3.5">
        {/* Checkbox Complete Button */}
        <button
          type="button"
          onClick={handleCompleteClick}
          disabled={isDone || isCompleting}
          aria-label={isDone ? "Quest completed" : `Complete quest: ${quest.title}`}
          data-testid={`quest-toggle-${quest.id}`}
          className={`grid size-9 shrink-0 place-items-center rounded-xl border text-sm transition-all focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 ${
            isDone
              ? "border-emerald-500 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
              : isInProgress
                ? "border-primary bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground"
                : "border-border bg-background text-muted-foreground hover:border-primary hover:text-primary"
          }`}
        >
          {isDone ? (
            <CheckCircle2 className="size-5" aria-hidden="true" />
          ) : isCompleting ? (
            <Zap className="size-4 animate-spin text-primary" aria-hidden="true" />
          ) : (
            <Check className="size-4 opacity-40 transition-opacity group-hover:opacity-100" aria-hidden="true" />
          )}
        </button>

        {/* Content Body */}
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3
              className={`text-base font-semibold leading-snug transition-all ${
                isDone
                  ? "line-through text-muted-foreground"
                  : "text-foreground"
              }`}
            >
              {quest.title}
            </h3>

            {/* Actions Menu Toggle */}
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => setMenuOpen(!menuOpen)}
                className="grid size-7 place-items-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground"
                aria-label="Quest actions menu"
              >
                <MoreVertical className="size-4" />
              </button>

              {menuOpen ? (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setMenuOpen(false)}
                    aria-hidden="true"
                  />
                  <div className="absolute right-0 top-8 z-50 w-44 rounded-xl border bg-card p-1.5 shadow-lg animate-in fade-in-50 zoom-in-95">
                    {!isDone ? (
                      isInProgress ? (
                        <button
                          type="button"
                          onClick={() => {
                            setMenuOpen(false);
                            onUpdateStatus(quest.id, "todo");
                          }}
                          className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-foreground transition hover:bg-muted"
                        >
                          <Clock className="size-3.5" />
                          <span>Mark as Ready (Todo)</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setMenuOpen(false);
                            onUpdateStatus(quest.id, "in_progress");
                          }}
                          className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-foreground transition hover:bg-muted"
                        >
                          <Play className="size-3.5 text-primary" />
                          <span>Start Working</span>
                        </button>
                      )
                    ) : null}

                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onEdit(quest);
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-foreground transition hover:bg-muted"
                    >
                      <Pencil className="size-3.5 text-muted-foreground" />
                      <span>Edit Quest</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onDelete(quest.id);
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-destructive transition hover:bg-destructive/10"
                    >
                      <Trash2 className="size-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </>
              ) : null}
            </div>
          </div>

          {quest.description ? (
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
              {quest.description}
            </p>
          ) : null}

          {/* Badges / Links Row */}
          <div className="mt-3.5 flex flex-wrap items-center gap-2">
            {/* XP Badge */}
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[0.7rem] font-bold ${
                isDone
                  ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                  : "bg-accent text-accent-foreground"
              }`}
            >
              <Zap className="size-3 text-primary" />
              {isDone ? `Earned +${quest.xpReward} XP` : `+${quest.xpReward} XP`}
            </span>

            {/* Time Estimate */}
            <span className="inline-flex items-center gap-1 rounded-md bg-muted/60 px-2 py-0.5 text-[0.7rem] text-muted-foreground">
              <Clock className="size-3" />
              {quest.estimatedMinutes}m
            </span>

            {/* Status indicator */}
            {isInProgress ? (
              <Badge variant="default" className="gap-1 bg-amber-500/15 text-[0.68rem] text-amber-700 hover:bg-amber-500/20 dark:text-amber-300">
                <span className="size-1.5 rounded-full bg-amber-500 animate-pulse" />
                In Progress
              </Badge>
            ) : null}

            {/* Linked Goal */}
            {linkedGoal ? (
              <span className="inline-flex items-center gap-1 rounded-md border bg-card px-2 py-0.5 text-[0.68rem] font-medium text-foreground">
                <Flag className="size-3 text-primary" />
                <span className="max-w-[120px] truncate sm:max-w-[180px]">{linkedGoal.title}</span>
              </span>
            ) : null}

            {/* Linked Skill */}
            {linkedSkill ? (
              <span className="inline-flex items-center gap-1 rounded-md border bg-card px-2 py-0.5 text-[0.68rem] font-medium text-foreground">
                <Waypoints className="size-3 text-primary" />
                <span className="max-w-[100px] truncate">{linkedSkill.name}</span>
              </span>
            ) : null}

            {/* Due Date */}
            {quest.dueDate ? (
              <span className="inline-flex items-center gap-1 text-[0.68rem] text-muted-foreground">
                <Calendar className="size-3" />
                {quest.dueDate}
              </span>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
}

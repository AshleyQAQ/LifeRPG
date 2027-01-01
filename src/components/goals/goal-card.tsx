"use client";

import { CheckCircle2, Edit3, Swords, Trash2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Goal } from "@/types/journey";

interface GoalCardProps {
  goal: Goal;
  onEdit: (goal: Goal) => void;
  onDelete: (id: string) => void;
  onSetMain: (id: string) => void;
  onUpdateProgress: (id: string, progress: number) => void;
}

export function GoalCard({
  goal,
  onEdit,
  onDelete,
  onSetMain,
  onUpdateProgress,
}: GoalCardProps) {
  const isCompleted = goal.status === "completed" || goal.progress >= 100;

  return (
    <article
      className={`group relative flex flex-col justify-between rounded-2xl border p-5 shadow-sm transition hover:shadow-md sm:p-6 ${
        goal.isMain
          ? "border-primary/50 bg-card shadow-primary/5"
          : "bg-card hover:border-foreground/20"
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {goal.isMain ? (
              <Badge variant="default" className="gap-1 bg-primary text-[0.65rem] font-bold">
                <Swords className="size-3" aria-hidden="true" />
                Main Quest
              </Badge>
            ) : (
              <Badge variant="outline" className="text-[0.65rem] font-medium text-muted-foreground">
                Side Quest
              </Badge>
            )}

            {goal.category ? (
              <Badge variant="secondary" className="text-[0.65rem]">
                {goal.category}
              </Badge>
            ) : null}

            {goal.roleTag ? (
              <Badge variant="outline" className="border-primary/40 bg-primary/10 text-[0.65rem] font-medium text-primary">
                {goal.roleTag}
              </Badge>
            ) : null}

            {isCompleted ? (
              <Badge variant="success" className="gap-1 text-[0.65rem]">
                <CheckCircle2 className="size-3" aria-hidden="true" />
                Completed
              </Badge>
            ) : null}
          </div>

          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onEdit(goal)}
              className="h-8 px-2 text-xs text-muted-foreground hover:text-foreground"
              aria-label={`Edit ${goal.title}`}
            >
              <Edit3 className="size-3.5" />
            </Button>
            {!goal.isMain ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onDelete(goal.id)}
                className="h-8 px-2 text-xs text-muted-foreground hover:text-destructive"
                aria-label={`Delete ${goal.title}`}
              >
                <Trash2 className="size-3.5" />
              </Button>
            ) : null}
          </div>
        </div>

        <h3 className="mt-3 text-base font-semibold leading-snug tracking-tight sm:text-lg">
          {goal.title}
        </h3>
        {goal.description ? (
          <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">
            {goal.description}
          </p>
        ) : null}
      </div>

      <div className="mt-6">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-muted-foreground">Progress</span>
          <span className="font-mono font-semibold">{goal.progress}%</span>
        </div>
        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              goal.isMain
                ? "bg-primary"
                : isCompleted
                  ? "bg-emerald-500"
                  : "bg-foreground/70"
            }`}
            style={{ width: `${goal.progress}%` }}
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-3">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onUpdateProgress(goal.id, Math.min(100, goal.progress + 10))}
              disabled={isCompleted}
              className="rounded-md border bg-background px-2 py-1 font-mono text-[0.68rem] font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground disabled:opacity-40"
            >
              +10%
            </button>
            <button
              type="button"
              onClick={() => onUpdateProgress(goal.id, Math.min(100, goal.progress + 25))}
              disabled={isCompleted}
              className="rounded-md border bg-background px-2 py-1 font-mono text-[0.68rem] font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground disabled:opacity-40"
            >
              +25%
            </button>
            {!isCompleted ? (
              <button
                type="button"
                onClick={() => onUpdateProgress(goal.id, 100)}
                className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-1 font-mono text-[0.68rem] font-medium text-emerald-600 transition hover:bg-emerald-500/20 dark:text-emerald-400"
              >
                Complete
              </button>
            ) : null}
          </div>

          {!goal.isMain && !isCompleted ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onSetMain(goal.id)}
              className="h-7 gap-1 px-2.5 text-[0.7rem]"
            >
              <Swords className="size-3 text-primary" aria-hidden="true" />
              Make Main Quest
            </Button>
          ) : null}
        </div>
      </div>
    </article>
  );
}


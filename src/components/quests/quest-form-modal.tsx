"use client";

import { useState } from "react";
import { Clock, Flag, Sparkles, Waypoints, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { Goal, Quest, Skill } from "@/types/journey";

const MINUTE_PRESETS = [15, 25, 45, 60];

export interface QuestFormValues {
  title: string;
  description: string;
  estimatedMinutes: number;
  xpReward: number;
  goalId?: string;
  skillId?: string;
  dueDate?: string;
  status: Quest["status"];
}

interface QuestFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (values: QuestFormValues) => Promise<void>;
  initialQuest?: Quest | null;
  availableGoals?: Goal[];
  availableSkills?: Skill[];
}

function QuestFormDialog({
  onClose,
  onSubmit,
  initialQuest,
  availableGoals = [],
  availableSkills = [],
}: Omit<QuestFormModalProps, "isOpen">) {
  const [title, setTitle] = useState(initialQuest?.title ?? "");
  const [description, setDescription] = useState(initialQuest?.description ?? "");
  const [estimatedMinutes, setEstimatedMinutes] = useState(
    initialQuest?.estimatedMinutes ?? 25,
  );
  const [xpReward, setXpReward] = useState(
    initialQuest?.xpReward ?? (initialQuest ? initialQuest.xpReward : 25),
  );
  const [goalId, setGoalId] = useState(initialQuest?.goalId ?? "");
  const [skillId, setSkillId] = useState(initialQuest?.skillId ?? "");
  const [dueDate, setDueDate] = useState(initialQuest?.dueDate ?? "");
  const [status, setStatus] = useState<Quest["status"]>(
    initialQuest?.status ?? "todo",
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleMinuteSelect(minutes: number) {
    setEstimatedMinutes(minutes);
    // If xpReward matches previous minute preset or initial default, auto update
    if (xpReward === estimatedMinutes || !initialQuest) {
      setXpReward(minutes);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;

    setIsSubmitting(true);
    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        estimatedMinutes: Number(estimatedMinutes) || 15,
        xpReward: Number(xpReward) || 10,
        goalId: goalId.trim() || undefined,
        skillId: skillId.trim() || undefined,
        dueDate: dueDate || undefined,
        status,
      });
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quest-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4 backdrop-blur-sm animate-in fade-in-0"
    >
      <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border bg-card p-6 shadow-xl sm:p-7">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-muted-foreground transition hover:bg-muted hover:text-foreground"
          aria-label="Close dialog"
        >
          <X className="size-4.5" />
        </button>

        <div className="flex items-center gap-2">
          <span className="grid size-8 place-items-center rounded-lg bg-accent text-accent-foreground">
            <Sparkles className="size-4 text-primary" aria-hidden="true" />
          </span>
          <div>
            <h2 id="quest-modal-title" className="text-lg font-semibold">
              {initialQuest ? "Edit Quest" : "New Quest"}
            </h2>
            <p className="text-xs text-muted-foreground">
              Define a focused task and assign experience rewards.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="quest-title"
              className="block text-xs font-medium text-foreground"
            >
              Quest Title <span className="text-primary">*</span>
            </label>
            <input
              id="quest-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Build Data Pipeline with Pandas"
              className="mt-1.5 w-full rounded-lg border bg-background px-3 py-2 text-sm shadow-sm transition placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          <div>
            <label
              htmlFor="quest-desc"
              className="block text-xs font-medium text-foreground"
            >
              Description / Notes
            </label>
            <textarea
              id="quest-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Actionable steps or key acceptance criteria..."
              className="mt-1.5 w-full rounded-lg border bg-background px-3 py-2 text-sm shadow-sm transition placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-foreground">
                Estimated Duration ({estimatedMinutes} min)
              </label>
              <span className="flex items-center gap-1 text-[0.7rem] text-muted-foreground">
                <Clock className="size-3" /> Focus time
              </span>
            </div>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {MINUTE_PRESETS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => handleMinuteSelect(m)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                    estimatedMinutes === m
                      ? "bg-primary text-primary-foreground"
                      : "border bg-muted/40 text-muted-foreground hover:bg-muted"
                  }`}
                >
                  {m}m
                </button>
              ))}
              <div className="flex items-center gap-1 rounded-lg border bg-muted/20 px-2.5 py-1">
                <input
                  type="number"
                  min="5"
                  max="480"
                  step="5"
                  value={estimatedMinutes}
                  onChange={(e) => setEstimatedMinutes(Number(e.target.value))}
                  className="w-12 bg-transparent text-center text-xs font-medium focus:outline-none"
                  aria-label="Custom duration in minutes"
                />
                <span className="text-xs text-muted-foreground">min</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="quest-xp"
                className="block text-xs font-medium text-foreground"
              >
                XP Reward
              </label>
              <div className="relative mt-1.5">
                <input
                  id="quest-xp"
                  type="number"
                  min="5"
                  max="1000"
                  step="5"
                  required
                  value={xpReward}
                  onChange={(e) => setXpReward(Number(e.target.value))}
                  className="w-full rounded-lg border bg-background px-3 py-2 pr-12 text-sm shadow-sm transition focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
                <span className="pointer-events-none absolute right-3 top-2.5 font-mono text-xs font-semibold text-muted-foreground">
                  XP
                </span>
              </div>
            </div>

            <div>
              <label
                htmlFor="quest-status"
                className="block text-xs font-medium text-foreground"
              >
                Initial Status
              </label>
              <select
                id="quest-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as Quest["status"])}
                className="mt-1.5 w-full rounded-lg border bg-background px-3 py-2 text-sm shadow-sm transition focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="todo">Ready / Todo</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="quest-goal"
                className="flex items-center gap-1.5 text-xs font-medium text-foreground"
              >
                <Flag className="size-3.5 text-primary" />
                Linked Goal
              </label>
              <select
                id="quest-goal"
                value={goalId}
                onChange={(e) => setGoalId(e.target.value)}
                className="mt-1.5 w-full rounded-lg border bg-background px-3 py-2 text-xs shadow-sm transition focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="">None (Independent)</option>
                {availableGoals.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.title} {g.isMain ? "(Main Quest)" : ""}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="quest-skill"
                className="flex items-center gap-1.5 text-xs font-medium text-foreground"
              >
                <Waypoints className="size-3.5 text-primary" />
                Linked Skill
              </label>
              <select
                id="quest-skill"
                value={skillId}
                onChange={(e) => setSkillId(e.target.value)}
                className="mt-1.5 w-full rounded-lg border bg-background px-3 py-2 text-xs shadow-sm transition focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="">None</option>
                {availableSkills.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} (Lv.{s.level})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="quest-due-date"
              className="block text-xs font-medium text-foreground"
            >
              Due / Target Date (Optional)
            </label>
            <input
              id="quest-due-date"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="mt-1.5 w-full rounded-lg border bg-background px-3 py-1.5 text-xs shadow-sm transition focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isSubmitting || !title.trim()}
            >
              {isSubmitting
                ? "Saving..."
                : initialQuest
                  ? "Save Changes"
                  : "Create Quest"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function QuestFormModal(props: QuestFormModalProps) {
  if (!props.isOpen) return null;
  return <QuestFormDialog key={props.initialQuest?.id ?? "new"} {...props} />;
}

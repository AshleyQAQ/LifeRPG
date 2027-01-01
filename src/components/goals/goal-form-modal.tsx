"use client";

import { useState } from "react";
import { Sparkles, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { Goal } from "@/types/journey";

const PRESET_CATEGORIES = [
  "Career",
  "Learning",
  "Programming",
  "Health & Fitness",
  "Personal Project",
  "Academics",
];

export interface GoalFormValues {
  title: string;
  description: string;
  progress: number;
  status: "active" | "completed" | "archived";
  isMain: boolean;
  category?: string;
  roleTag?: string;
  targetDate?: string;
}

export const PRESET_ROLES = [
  "Student / Scholar",
  "Software Engineer",
  "Athlete / Fitness",
  "Language Learner",
  "Creative Artist",
  "Career Pro",
];

interface GoalFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (values: GoalFormValues) => Promise<void>;
  initialGoal?: Goal | null;
}

function GoalFormDialog({
  onClose,
  onSubmit,
  initialGoal,
}: Omit<GoalFormModalProps, "isOpen">) {
  const [title, setTitle] = useState(initialGoal?.title ?? "");
  const [description, setDescription] = useState(initialGoal?.description ?? "");
  const [category, setCategory] = useState(initialGoal?.category ?? "Career");
  const [roleTag, setRoleTag] = useState(initialGoal?.roleTag ?? "");
  const [progress, setProgress] = useState(initialGoal?.progress ?? 0);
  const [isMain, setIsMain] = useState(Boolean(initialGoal?.isMain));
  const [targetDate, setTargetDate] = useState(initialGoal?.targetDate ?? "");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;

    setIsSubmitting(true);
    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        progress,
        status: progress >= 100 ? "completed" : "active",
        isMain,
        category: category.trim() || undefined,
        roleTag: roleTag.trim() || undefined,
        targetDate: targetDate || undefined,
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
      aria-labelledby="goal-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4 backdrop-blur-sm animate-in fade-in-0"
    >
      <div className="relative w-full max-w-lg rounded-2xl border bg-card p-6 shadow-xl sm:p-7">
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
            <h2 id="goal-modal-title" className="text-lg font-semibold">
              {initialGoal ? "Edit Goal" : "Add New Goal"}
            </h2>
            <p className="text-xs text-muted-foreground">
              Define your real-life objective as an RPG quest.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="goal-title" className="block text-xs font-medium text-foreground">
              Goal Title <span className="text-primary">*</span>
            </label>
            <input
              id="goal-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Master Machine Learning Fundamentals"
              className="mt-1.5 w-full rounded-lg border bg-background px-3 py-2 text-sm shadow-sm transition placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          <div>
            <label htmlFor="goal-desc" className="block text-xs font-medium text-foreground">
              Description
            </label>
            <textarea
              id="goal-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What does success look like? What will you gain?"
              className="mt-1.5 w-full rounded-lg border bg-background px-3 py-2 text-sm shadow-sm transition placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="goal-role" className="block text-xs font-medium text-foreground">
                Persona / Role Track (身份角色)
              </label>
              <span className="text-[0.65rem] text-muted-foreground">Parallel Role Identity</span>
            </div>
            <input
              id="goal-role"
              type="text"
              value={roleTag}
              onChange={(e) => setRoleTag(e.target.value)}
              placeholder="e.g. Software Engineer, Graduate Student, Athlete..."
              className="mt-1.5 w-full rounded-lg border bg-background px-3 py-2 text-xs shadow-sm transition placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {PRESET_ROLES.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRoleTag(r)}
                  className={`rounded-full px-2 py-0.5 text-[0.65rem] font-medium transition ${
                    roleTag === r
                      ? "bg-primary text-primary-foreground font-semibold"
                      : "border bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-foreground">
              Category
            </label>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {PRESET_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-full px-2.5 py-1 text-xs font-medium transition ${
                    category === cat
                      ? "bg-primary text-primary-foreground"
                      : "border bg-muted/50 text-muted-foreground hover:bg-muted"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="goal-progress" className="block text-xs font-medium text-foreground">
                Progress: {progress}%
              </label>
              <input
                id="goal-progress"
                type="range"
                min="0"
                max="100"
                step="5"
                value={progress}
                onChange={(e) => setProgress(Number(e.target.value))}
                className="mt-2 w-full accent-primary"
              />
            </div>

            <div>
              <label htmlFor="goal-date" className="block text-xs font-medium text-foreground">
                Target Date (Optional)
              </label>
              <input
                id="goal-date"
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="mt-1.5 w-full rounded-lg border bg-background px-3 py-1.5 text-xs shadow-sm transition focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>

          <div className="rounded-xl border border-primary/20 bg-accent/40 p-3">
            <label className="flex cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                checked={isMain}
                onChange={(e) => setIsMain(e.target.checked)}
                className="size-4 rounded border-primary accent-primary"
              />
              <div>
                <p className="text-xs font-medium text-foreground">Set as Main Quest</p>
                <p className="text-[0.7rem] text-muted-foreground">
                  The primary quest featured on your dashboard hero banner.
                </p>
              </div>
            </label>
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={isSubmitting || !title.trim()}>
              {isSubmitting ? "Saving..." : initialGoal ? "Save Changes" : "Create Goal"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function GoalFormModal(props: GoalFormModalProps) {
  if (!props.isOpen) return null;
  return <GoalFormDialog key={props.initialGoal?.id ?? "new"} {...props} />;
}

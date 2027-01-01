"use client";

import { useState } from "react";
import { Waypoints, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { Skill } from "@/types/journey";

export interface SkillFormValues {
  name: string;
  description: string;
  level: number;
  progress: number;
  status: "available" | "learning" | "mastered";
  parentSkillId?: string;
  category?: string;
}

interface SkillFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (values: SkillFormValues) => Promise<void>;
  initialSkill?: Skill | null;
  parentSkillId?: string;
  availableSkills?: Skill[];
}

function SkillFormDialog({
  onClose,
  onSubmit,
  initialSkill,
  parentSkillId,
  availableSkills = [],
}: Omit<SkillFormModalProps, "isOpen">) {
  const [name, setName] = useState(initialSkill?.name ?? "");
  const [description, setDescription] = useState(initialSkill?.description ?? "");
  const [level, setLevel] = useState(initialSkill?.level ?? 1);
  const [progress, setProgress] = useState(initialSkill?.progress ?? 20);
  const [category, setCategory] = useState(initialSkill?.category ?? "");
  const [parentId, setParentId] = useState<string>(
    initialSkill?.parentSkillId ?? parentSkillId ?? "",
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;

    setIsSubmitting(true);
    try {
      const clampedProgress = Math.max(0, Math.min(100, progress));
      await onSubmit({
        name: name.trim(),
        description: description.trim(),
        level: Math.max(1, level),
        progress: clampedProgress,
        status: clampedProgress >= 100 || level >= 5 ? "mastered" : "learning",
        parentSkillId: parentId.trim() || undefined,
        category: category.trim() || undefined,
      });
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  }

  // Candidates for parent skill (exclude current skill to avoid cycles)
  const parentCandidates = availableSkills.filter(
    (s) => !initialSkill || s.id !== initialSkill.id,
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="skill-modal-title"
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

        <div className="flex items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-xl bg-accent text-accent-foreground">
            <Waypoints className="size-4.5 text-primary" aria-hidden="true" />
          </span>
          <div>
            <h2 id="skill-modal-title" className="text-lg font-semibold">
              {initialSkill
                ? "Edit Skill"
                : parentSkillId
                  ? "Add Sub-Skill"
                  : "Add New Skill"}
            </h2>
            <p className="text-xs text-muted-foreground">
              Define a core competency or branching ability on your skill tree.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="skill-name" className="block text-xs font-medium text-foreground">
              Skill Name <span className="text-primary">*</span>
            </label>
            <input
              id="skill-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Pandas DataFrames, Docker, SQL JOINs"
              className="mt-1.5 w-full rounded-lg border bg-background px-3 py-2 text-sm shadow-xs transition placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          <div>
            <label htmlFor="skill-desc" className="block text-xs font-medium text-foreground">
              Description
            </label>
            <textarea
              id="skill-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What does this skill enable you to build or accomplish?"
              className="mt-1.5 w-full rounded-lg border bg-background px-3 py-2 text-sm shadow-xs transition placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          {parentCandidates.length > 0 ? (
            <div>
              <label htmlFor="parent-skill" className="block text-xs font-medium text-foreground">
                Parent Skill (Branch from)
              </label>
              <select
                id="parent-skill"
                value={parentId}
                onChange={(e) => setParentId(e.target.value)}
                className="mt-1.5 w-full rounded-lg border bg-background px-3 py-2 text-sm shadow-xs transition focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="">None (Independent Skill Pillar)</option>
                {parentCandidates.map((parent) => (
                  <option key={parent.id} value={parent.id}>
                    {parent.name} (Lv.{parent.level})
                  </option>
                ))}
              </select>
            </div>
          ) : null}

          <div>
            <label htmlFor="skill-category" className="block text-xs font-medium text-foreground">
              Category / Tag (Optional)
            </label>
            <input
              id="skill-category"
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="e.g. Core, AI, Data, Frontend"
              className="mt-1.5 w-full rounded-lg border bg-background px-3 py-2 text-sm shadow-xs transition placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="skill-level" className="block text-xs font-medium text-foreground">
                Current Level: {level}
              </label>
              <input
                id="skill-level"
                type="number"
                min="1"
                max="20"
                value={level}
                onChange={(e) => setLevel(Number(e.target.value))}
                className="mt-1.5 w-full rounded-lg border bg-background px-3 py-1.5 text-sm shadow-xs transition focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>

            <div>
              <label htmlFor="skill-progress" className="block text-xs font-medium text-foreground">
                Mastery Progress: {progress}%
              </label>
              <input
                id="skill-progress"
                type="range"
                min="0"
                max="100"
                step="5"
                value={progress}
                onChange={(e) => setProgress(Number(e.target.value))}
                className="mt-3.5 w-full accent-primary"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={isSubmitting || !name.trim()}>
              {isSubmitting
                ? "Saving..."
                : initialSkill
                  ? "Save Changes"
                  : "Create Skill"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function SkillFormModal(props: SkillFormModalProps) {
  if (!props.isOpen) return null;
  return (
    <SkillFormDialog
      key={`${props.initialSkill?.id ?? "new"}-${props.parentSkillId ?? "root"}`}
      {...props}
    />
  );
}

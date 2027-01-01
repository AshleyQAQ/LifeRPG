"use client";

import { useMemo, useState } from "react";
import {
  CornerDownRight,
  Edit2,
  GitBranch,
  Search,
  Sparkles,
  Trash2,
  Trophy,
  Waypoints,
  Zap,
} from "lucide-react";

import { cn } from "@/lib/utils";
import type { Skill } from "@/types/journey";

export interface SkillListViewProps {
  skills: Skill[];
  selectedSkillId?: string | null;
  onSelectSkill: (skill: Skill) => void;
  onQuickBoost: (skillId: string, amount: number) => void;
  onLevelUp: (skillId: string) => void;
  onAddSubSkill: (parentSkill: Skill) => void;
  onEdit: (skill: Skill) => void;
  onDelete: (skillId: string) => void;
}

export function SkillListView({
  skills,
  selectedSkillId,
  onSelectSkill,
  onQuickBoost,
  onLevelUp,
  onAddSubSkill,
  onEdit,
  onDelete,
}: SkillListViewProps) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "learning" | "mastered">("all");

  // Build hierarchy maps
  const { rootSkills, childrenMap } = useMemo(() => {
    const rootList: Skill[] = [];
    const childMap = new Map<string, Skill[]>();
    const skillIds = new Set(skills.map((s) => s.id));

    skills.forEach((s) => childMap.set(s.id, []));

    skills.forEach((s) => {
      if (s.parentSkillId && skillIds.has(s.parentSkillId)) {
        childMap.get(s.parentSkillId)?.push(s);
      } else {
        rootList.push(s);
      }
    });

    return { rootSkills: rootList, childrenMap: childMap };
  }, [skills]);

  const filteredRoots = useMemo(() => {
    const isMatching = (s: Skill) => {
      const matchesSearch =
        !search.trim() ||
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        (s.description && s.description.toLowerCase().includes(search.toLowerCase())) ||
        (s.category && s.category.toLowerCase().includes(search.toLowerCase()));

      const isMastered = s.status === "mastered" || s.progress >= 100 || s.level >= 5;
      const matchesStatus =
        filter === "all" ||
        (filter === "mastered" && isMastered) ||
        (filter === "learning" && !isMastered);

      return Boolean(matchesSearch && matchesStatus);
    };

    return rootSkills.filter((root) => {
      if (isMatching(root)) return true;
      const children = childrenMap.get(root.id) ?? [];
      return children.some(isMatching);
    });
  }, [rootSkills, childrenMap, search, filter]);

  return (
    <div className="space-y-4">
      {/* Search & Filter Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search skills by name, desc, or tag..."
            className="w-full rounded-xl border bg-card pl-9 pr-3 py-2 text-xs shadow-2xs transition placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>

        <div className="flex items-center gap-1.5 self-start sm:self-auto">
          {(["all", "learning", "mastered"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={cn(
                "rounded-lg px-2.5 py-1 text-xs font-medium capitalize transition",
                filter === tab
                  ? "bg-accent text-accent-foreground font-semibold"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* List Container */}
      {filteredRoots.length === 0 ? (
        <div className="rounded-2xl border border-dashed p-8 text-center text-muted-foreground">
          <Waypoints className="mx-auto size-8 stroke-1 text-muted-foreground/40 mb-2" />
          <p className="text-sm">No skills found matching your filters.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredRoots.map((root) => {
            const children = childrenMap.get(root.id) ?? [];
            return (
              <div
                key={root.id}
                className="overflow-hidden rounded-2xl border bg-card shadow-xs transition"
              >
                {/* Root Skill Item */}
                <SkillItemRow
                  skill={root}
                  isSelected={root.id === selectedSkillId}
                  onSelect={() => onSelectSkill(root)}
                  onQuickBoost={() => onQuickBoost(root.id, 10)}
                  onLevelUp={() => onLevelUp(root.id)}
                  onAddSubSkill={() => onAddSubSkill(root)}
                  onEdit={() => onEdit(root)}
                  onDelete={() => onDelete(root.id)}
                />

                {/* Sub-Skills */}
                {children.length > 0 && (
                  <div className="border-t bg-muted/15 divide-y divide-border/50 pl-6 sm:pl-9">
                    {children.map((child) => (
                      <div key={child.id} className="relative flex items-center">
                        <CornerDownRight className="absolute -left-4 sm:-left-5 size-3.5 text-muted-foreground/60" />
                        <SkillItemRow
                          skill={child}
                          isChild
                          isSelected={child.id === selectedSkillId}
                          onSelect={() => onSelectSkill(child)}
                          onQuickBoost={() => onQuickBoost(child.id, 10)}
                          onLevelUp={() => onLevelUp(child.id)}
                          onAddSubSkill={() => onAddSubSkill(child)}
                          onEdit={() => onEdit(child)}
                          onDelete={() => onDelete(child.id)}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function SkillItemRow({
  skill,
  isChild = false,
  isSelected = false,
  onSelect,
  onQuickBoost,
  onLevelUp,
  onAddSubSkill,
  onEdit,
  onDelete,
}: {
  skill: Skill;
  isChild?: boolean;
  isSelected?: boolean;
  onSelect: () => void;
  onQuickBoost: () => void;
  onLevelUp: () => void;
  onAddSubSkill: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const isMastered = skill.status === "mastered" || skill.progress >= 100 || skill.level >= 5;

  return (
    <div
      onClick={onSelect}
      className={cn(
        "flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 transition cursor-pointer hover:bg-muted/40",
        isSelected && "bg-accent/40 ring-1 ring-inset ring-primary",
      )}
    >
      {/* Info */}
      <div className="flex items-start gap-3 min-w-0">
        <span
          className={cn(
            "mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg text-xs",
            isMastered
              ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
              : "bg-accent text-accent-foreground",
          )}
        >
          {isMastered ? (
            <Trophy className="size-3.5 text-amber-500" />
          ) : (
            <Waypoints className="size-3.5 text-primary" />
          )}
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <h4 className="text-sm font-semibold text-foreground truncate">{skill.name}</h4>
            <span
              className={cn(
                "rounded px-1.5 py-0.2 text-[0.65rem] font-bold uppercase",
                isMastered
                  ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                  : "bg-primary/15 text-primary",
              )}
            >
              Lv.{skill.level}
            </span>
            {skill.category && (
              <span className="rounded bg-muted px-1.5 py-0.2 text-[0.65rem] text-muted-foreground font-mono">
                {skill.category}
              </span>
            )}
          </div>
          {skill.description && (
            <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
              {skill.description}
            </p>
          )}

          {/* Progress Mini Bar */}
          <div className="mt-2 flex items-center gap-2 max-w-xs">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
              <div
                className={cn(
                  "h-full rounded-full transition-all duration-300",
                  isMastered ? "bg-amber-500" : "bg-primary",
                )}
                style={{ width: `${Math.min(100, Math.max(0, skill.progress))}%` }}
              />
            </div>
            <span className="font-mono text-[0.65rem] text-muted-foreground shrink-0">
              {skill.progress}%
            </span>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex items-center gap-1 self-end sm:self-auto shrink-0 pt-1 sm:pt-0"
      >
        <button
          type="button"
          onClick={onQuickBoost}
          title="Quick +10% EXP"
          className="inline-flex items-center gap-0.5 rounded-lg border bg-background px-2 py-1 text-xs font-medium text-foreground shadow-2xs transition hover:border-primary/50 hover:bg-accent hover:text-accent-foreground"
        >
          <Zap className="size-3 text-primary" />
          +10%
        </button>

        <button
          type="button"
          onClick={onLevelUp}
          title="Level Up"
          className="inline-flex items-center gap-0.5 rounded-lg border bg-primary/10 px-2 py-1 text-xs font-semibold text-primary shadow-2xs transition hover:bg-primary/20"
        >
          <Sparkles className="size-3" />
          Lv.+1
        </button>

        {!isChild && (
          <button
            type="button"
            onClick={onAddSubSkill}
            title="Add Sub-Skill"
            className="rounded-lg p-1.5 text-muted-foreground transition hover:bg-muted hover:text-foreground"
          >
            <GitBranch className="size-3.5" />
          </button>
        )}

        <button
          type="button"
          onClick={onEdit}
          title="Edit Skill"
          className="rounded-lg p-1.5 text-muted-foreground transition hover:bg-muted hover:text-foreground"
        >
          <Edit2 className="size-3.5" />
        </button>

        <button
          type="button"
          onClick={onDelete}
          title="Delete Skill"
          className="rounded-lg p-1.5 text-muted-foreground transition hover:bg-danger/10 hover:text-danger"
        >
          <Trash2 className="size-3.5" />
        </button>
      </div>
    </div>
  );
}

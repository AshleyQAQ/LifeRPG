"use client";

import { memo } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import { CheckCircle2, ChevronUp, Sparkles, Trophy, Waypoints } from "lucide-react";

import { cn } from "@/lib/utils";
import type { Skill } from "@/types/journey";

export interface SkillNodeData extends Record<string, unknown> {
  skill: Skill;
  isSelected?: boolean;
  onSelect?: (skill: Skill) => void;
  onQuickBoost?: (skillId: string, amount: number) => void;
}

export const SkillNode = memo(function SkillNode({
  data,
  selected,
}: NodeProps & { data: SkillNodeData }) {
  const { skill, isSelected = false, onSelect, onQuickBoost } = data;
  const isMastered = skill.status === "mastered" || skill.progress >= 100 || skill.level >= 5;
  const isLearning = skill.status === "learning" || (skill.progress > 0 && !isMastered);
  const activeSelected = selected || isSelected;

  function handleClick() {
    onSelect?.(skill);
  }

  function handleBoost(e: React.MouseEvent) {
    e.stopPropagation();
    onQuickBoost?.(skill.id, 10);
  }

  return (
    <div
      role="button"
      tabIndex={0}
      data-testid={`skill-node-${skill.id}`}
      onClick={handleClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect?.(skill);
        }
      }}
      className={cn(
        "group relative w-64 rounded-xl border bg-card p-3.5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md focus:outline-none cursor-pointer select-none",
        activeSelected && "ring-2 ring-primary ring-offset-2 ring-offset-background",
        isMastered
          ? "border-amber-500/50 bg-gradient-to-b from-amber-500/5 to-card shadow-amber-500/10"
          : isLearning
            ? "border-primary/40 bg-gradient-to-b from-primary/5 to-card"
            : "border-border/80 hover:border-border",
      )}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="!size-2.5 !-top-1.5 !bg-primary/70 !border-2 !border-background transition group-hover:scale-125"
      />

      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[0.65rem] font-semibold tracking-wide uppercase",
              isMastered
                ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                : "bg-primary/15 text-primary",
            )}
          >
            {isMastered ? (
              <Trophy className="size-3 text-amber-500" aria-hidden="true" />
            ) : (
              <Sparkles className="size-3 text-primary" aria-hidden="true" />
            )}
            Lv.{skill.level}
          </span>

          {skill.category && (
            <span className="rounded bg-muted px-1.5 py-0.5 text-[0.65rem] text-muted-foreground truncate max-w-[80px]">
              {skill.category}
            </span>
          )}
        </div>

        <span
          className={cn(
            "text-[0.65rem] font-medium capitalize",
            isMastered
              ? "text-amber-600 dark:text-amber-400 font-semibold"
              : isLearning
                ? "text-primary"
                : "text-muted-foreground",
          )}
        >
          {isMastered ? "Mastered" : isLearning ? "Learning" : "Available"}
        </span>
      </div>

      <div className="mt-2 flex items-start gap-2">
        <div
          className={cn(
            "mt-0.5 grid size-6 shrink-0 place-items-center rounded-lg text-xs",
            isMastered
              ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
              : "bg-accent text-accent-foreground",
          )}
        >
          {isMastered ? (
            <CheckCircle2 className="size-3.5" aria-hidden="true" />
          ) : (
            <Waypoints className="size-3.5 text-primary" aria-hidden="true" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <h4 className="text-sm font-semibold text-foreground truncate">{skill.name}</h4>
          {skill.description ? (
            <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
              {skill.description}
            </p>
          ) : null}
        </div>
      </div>

      <div className="mt-3">
        <div className="flex items-center justify-between text-[0.7rem] text-muted-foreground">
          <span>Mastery</span>
          <span className="font-mono font-medium text-foreground">{skill.progress}%</span>
        </div>
        <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-muted">
          <div
            className={cn(
              "h-full rounded-full transition-all duration-300",
              isMastered
                ? "bg-amber-500"
                : "bg-gradient-to-r from-primary/80 to-primary",
            )}
            style={{ width: `${Math.min(100, Math.max(0, skill.progress))}%` }}
          />
        </div>
      </div>

      <div className="mt-2.5 flex items-center justify-between pt-1">
        <span className="text-[0.65rem] text-muted-foreground group-hover:text-foreground transition-colors">
          Click to inspect
        </span>
        <button
          type="button"
          data-testid={`boost-btn-${skill.id}`}
          onClick={handleBoost}
          onPointerDown={(e) => e.stopPropagation()}
          title={`Quick +10% EXP boost for ${skill.name}`}
          className="nodrag nopan relative z-20 inline-flex items-center gap-0.5 rounded-md border bg-background px-1.5 py-0.5 text-[0.65rem] font-medium text-muted-foreground shadow-xs transition hover:border-primary/50 hover:bg-accent hover:text-accent-foreground"
        >
          <ChevronUp className="size-3 text-primary" aria-hidden="true" />
          +10%
        </button>
      </div>

      <Handle
        type="source"
        position={Position.Bottom}
        className="!size-2.5 !-bottom-1.5 !bg-primary/70 !border-2 !border-background transition group-hover:scale-125"
      />
    </div>
  );
});

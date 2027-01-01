"use client";

import { useMemo } from "react";
import { Award, Flame, Paintbrush, ShieldCheck, Sparkles, Trophy } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { Profile } from "@/types/journey";
import { ModularAvatar } from "./avatar-renderer";
import { defaultAvatarConfig } from "./avatar-types";

export interface PlayerCardProps {
  profile: Profile;
  onEditCharacter?: () => void;
  className?: string;
  isLevelingUp?: boolean;
  activeRoleTag?: string;
}

export function PlayerCard({
  profile,
  onEditCharacter,
  className = "",
  isLevelingUp = false,
  activeRoleTag,
}: PlayerCardProps) {
  const avatar = profile.avatar || defaultAvatarConfig;
  const level = profile.level || 1;
  const totalXp = profile.totalXp || 0;
  const currentLevelXp = totalXp % 100;
  const xpNeeded = 100 - currentLevelXp;

  // Compute RPG Adventurer Tier
  const tier = useMemo(() => {
    if (level >= 20) {
      return {
        name: "Gold Legend",
        frameColor: "border-amber-400 dark:border-amber-500 shadow-amber-500/20 ring-2 ring-amber-400/40",
        badgeBg: "bg-amber-500 text-white",
        icon: Trophy,
      };
    }
    if (level >= 10) {
      return {
        name: "Silver Champion",
        frameColor: "border-slate-300 dark:border-slate-500 shadow-slate-400/20 ring-2 ring-slate-300/40",
        badgeBg: "bg-slate-600 text-white dark:bg-slate-400 dark:text-slate-950",
        icon: ShieldCheck,
      };
    }
    if (level >= 5) {
      return {
        name: "Bronze Adventurer",
        frameColor: "border-amber-700/60 dark:border-amber-700 shadow-amber-900/10 ring-2 ring-amber-700/30",
        badgeBg: "bg-amber-700 text-white",
        icon: Award,
      };
    }
    return {
      name: "Novice Apprentice",
      frameColor: "border-primary/40 shadow-primary/10 ring-1 ring-primary/20",
      badgeBg: "bg-primary text-primary-foreground",
      icon: Sparkles,
    };
  }, [level]);

  const TierIcon = tier.icon;

  return (
    <section
      className={`relative overflow-hidden rounded-3xl border bg-card p-6 shadow-xs transition-all ${className} ${
        isLevelingUp ? "animate-bounce ring-4 ring-amber-400 duration-500" : ""
      }`}
      aria-label="Player Character Profile Card"
    >
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        {/* Left: Avatar with RPG Tier Frame */}
        <div className="flex items-center gap-5">
          <div className="relative">
            <div
              className={`grid size-28 shrink-0 place-items-center rounded-2xl border-2 bg-background p-1.5 shadow-md sm:size-32 ${tier.frameColor} transition-transform hover:scale-105`}
            >
              <ModularAvatar config={avatar} size={112} />
            </div>

            {/* Tier Badge pill on avatar bottom */}
            <div className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[0.65rem] font-bold shadow-xs ${tier.badgeBg}`}
              >
                <TierIcon className="size-3" aria-hidden="true" />
                Lv.{level}
              </span>
            </div>
          </div>

          {/* Character Identity */}
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-accent px-2 py-0.5 text-[0.68rem] font-semibold text-accent-foreground uppercase tracking-wide">
                {tier.name}
              </span>
              <span className="inline-flex items-center gap-1 text-[0.7rem] font-medium text-amber-600 dark:text-amber-400">
                <Flame className="size-3.5 fill-current" aria-hidden="true" />
                Streak Active
              </span>
            </div>

            <h1 className="mt-1.5 truncate text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Hi, {profile.nickname}
            </h1>

            <p className="mt-0.5 text-xs text-muted-foreground capitalize sm:text-sm">
              {profile.currentRole.replace("-", " ")} · {activeRoleTag || profile.field}
            </p>

            {onEditCharacter && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onEditCharacter}
                className="mt-2.5 h-7 gap-1.5 px-2.5 text-xs text-muted-foreground hover:text-foreground"
              >
                <Paintbrush className="size-3 text-primary" aria-hidden="true" />
                Edit Character
              </Button>
            )}
          </div>
        </div>

        {/* Right: XP Progress Bar & Stats */}
        <div className="flex flex-col justify-center rounded-2xl border bg-background/50 p-4 sm:min-w-64">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span>Level {level}</span>
            <span className="font-mono text-muted-foreground">
              {currentLevelXp} / 100 XP
            </span>
          </div>

          {/* Progress bar */}
          <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary transition-all duration-500 ease-out"
              style={{ width: `${currentLevelXp}%` }}
            />
          </div>

          <div className="mt-2 flex items-center justify-between text-[0.68rem] text-muted-foreground">
            <span>{xpNeeded} XP to Level {level + 1}</span>
            <span className="font-mono font-medium">Total: {totalXp} XP</span>
          </div>
        </div>
      </div>
    </section>
  );
}

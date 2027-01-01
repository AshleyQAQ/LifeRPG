"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  Compass,
  Edit3,
  ExternalLink,
  Flag,
  Plus,
  Sparkles,
  Swords,
  Target,
  Trophy,
  Zap,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AvatarCreator } from "@/components/avatar/avatar-creator";
import { PlayerCard } from "@/components/avatar/player-card";
import { defaultAvatarConfig } from "@/components/avatar/avatar-types";
import { GoalFormModal, type GoalFormValues } from "@/components/goals/goal-form-modal";
import { useGoals } from "@/hooks/use-goals";
import { profileRepository } from "@/data/repositories/profile-repository";
import { taskRepository } from "@/data/repositories/task-repository";
import {
  ACHIEVEMENTS,
  getUnlockedAchievementIds,
  getUnlockedRewardIds,
} from "@/domain/achievements/achievement-service";
import type { AvatarConfig, Goal, JourneyData, Quest } from "@/types/journey";

export function DashboardOverview({
  journey,
  isDemo = false,
}: {
  journey: JourneyData;
  isDemo?: boolean;
}) {
  const { profile, skills, tasks } = journey;

  // Live Goals hook for parallel goal switching & in-place editing
  const {
    goals: liveGoals,
    mainGoal: liveMainGoal,
    addGoal,
    updateGoal,
    updateProgress: updateGoalProgress,
    setMainGoal,
  } = useGoals(!isDemo);

  const allGoals = useMemo(() => {
    if (isDemo) return [journey.mainGoal];
    if (liveGoals && liveGoals.length > 0) return liveGoals;
    return [journey.mainGoal];
  }, [isDemo, liveGoals, journey.mainGoal]);

  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null);
  const currentGoal: Goal = useMemo(() => {
    return (
      allGoals.find((g) => g.id === selectedGoalId) ??
      allGoals.find((g) => g.isMain) ??
      liveMainGoal ??
      allGoals[0] ??
      journey.mainGoal
    );
  }, [allGoals, selectedGoalId, liveMainGoal, journey.mainGoal]);

  // Goal Form Modal state
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);

  // Local state for demo interaction or optimistic feedback
  const [demoTasks, setDemoTasks] = useState<Quest[]>(tasks);
  const [demoXpBonus, setDemoXpBonus] = useState(0);
  const [completedNotification, setCompletedNotification] = useState<string | null>(null);
  const [achievementNotification, setAchievementNotification] = useState<string | null>(null);
  const [isLevelingUp, setIsLevelingUp] = useState(false);

  // Avatar editor modal state
  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);
  const [draftAvatar, setDraftAvatar] = useState<AvatarConfig>(profile.avatar || defaultAvatarConfig);
  const [isSavingAvatar, setIsSavingAvatar] = useState(false);

  const displayTasks = isDemo ? demoTasks : tasks;
  const totalXp = profile.totalXp + (isDemo ? demoXpBonus : 0);
  const calculatedLevel = Math.floor(totalXp / 100) + 1;
  const displayLevel = isDemo ? calculatedLevel : profile.level;

  const completedCount = displayTasks.filter(
    (t) => t.status === "completed",
  ).length;

  const unlockedRewardIds = useMemo(() => {
    return getUnlockedRewardIds({
      profile: isDemo ? { ...profile, level: displayLevel, totalXp } : profile,
      mainGoal: currentGoal,
      skills,
      tasks: displayTasks,
    });
  }, [isDemo, profile, displayLevel, totalXp, currentGoal, skills, displayTasks]);

  function checkNewlyUnlockedAchievements(
    prevUnlockedIds: string[],
    newContext: {
      level: number;
      totalXp: number;
      completedQuestsCount: number;
      maxGoalProgress: number;
      totalGoalsCount: number;
    },
  ) {
    const prevSet = new Set(prevUnlockedIds);
    const nowUnlocked = ACHIEVEMENTS.filter((a) => a.checkUnlocked(newContext));
    const fresh = nowUnlocked.filter((a) => !prevSet.has(a.id));
    if (fresh.length > 0) {
      const top = fresh[0];
      setAchievementNotification(
        `🏆 Achievement Unlocked: ${top.title}! Reward unlocked: "${top.rewardName}"!`,
      );
      setTimeout(() => setAchievementNotification(null), 6000);
    }
  }

  async function handleToggleTask(task: Quest) {
    if (task.status === "completed") return;

    const prevAchIds = getUnlockedAchievementIds({
      profile: isDemo ? { ...profile, level: displayLevel, totalXp } : profile,
      mainGoal: currentGoal,
      skills,
      tasks: displayTasks,
    });

    if (isDemo) {
      const nextTasks = demoTasks.map((t) =>
        t.id === task.id ? { ...t, status: "completed" as const } : t,
      );
      setDemoTasks(nextTasks);
      setDemoXpBonus((prev) => prev + task.xpReward);
      const nextTotalXp = totalXp + task.xpReward;
      const nextLevel = Math.floor(nextTotalXp / 100) + 1;

      checkNewlyUnlockedAchievements(prevAchIds, {
        level: nextLevel,
        totalXp: nextTotalXp,
        completedQuestsCount: nextTasks.filter((t) => t.status === "completed").length,
        maxGoalProgress: currentGoal.progress,
        totalGoalsCount: allGoals.length,
      });

      if (nextLevel > calculatedLevel) {
        setIsLevelingUp(true);
        setCompletedNotification(`🎉 LEVEL UP! You reached Level ${nextLevel}!`);
        setTimeout(() => setIsLevelingUp(false), 3500);
      } else {
        setCompletedNotification(`+${task.xpReward} XP: Quest completed!`);
        setTimeout(() => setCompletedNotification(null), 3000);
      }
      return;
    }

    try {
      const result = await taskRepository.completeTask(task.id);
      const updatedTasks = tasks.map((t) =>
        t.id === task.id ? { ...t, status: "completed" as const } : t,
      );

      checkNewlyUnlockedAchievements(prevAchIds, {
        level: result.newLevel,
        totalXp: result.newTotalXp,
        completedQuestsCount: updatedTasks.filter((t) => t.status === "completed").length,
        maxGoalProgress: currentGoal.progress,
        totalGoalsCount: allGoals.length,
      });

      if (result.newLevel > profile.level) {
        setIsLevelingUp(true);
        setCompletedNotification(`🎉 LEVEL UP! You reached Level ${result.newLevel}!`);
        setTimeout(() => setIsLevelingUp(false), 3500);
      } else {
        setCompletedNotification(`+${result.xpEarned} XP: Quest completed!`);
        setTimeout(() => setCompletedNotification(null), 3000);
      }
    } catch (err) {
      console.warn("handleToggleTask error:", err);
    }
  }

  async function handleQuickBoostGoal() {
    if (isDemo) return;
    const prevAchIds = getUnlockedAchievementIds({
      profile,
      mainGoal: currentGoal,
      skills,
      tasks,
    });
    const newProgress = Math.min(100, currentGoal.progress + 10);
    await updateGoalProgress(currentGoal.id, newProgress);

    checkNewlyUnlockedAchievements(prevAchIds, {
      level: profile.level,
      totalXp: profile.totalXp,
      completedQuestsCount: tasks.filter((t) => t.status === "completed").length,
      maxGoalProgress: newProgress,
      totalGoalsCount: allGoals.length,
    });
  }

  async function handleGoalSubmit(values: GoalFormValues) {
    if (isDemo) return;
    if (editingGoal) {
      await updateGoal(editingGoal.id, values);
    } else {
      await addGoal(values);
    }
  }

  async function handleSetAsMainQuest() {
    if (isDemo) return;
    await setMainGoal(currentGoal.id);
    setCompletedNotification(`⚔️ "${currentGoal.title}" is now your Primary Main Quest!`);
    setTimeout(() => setCompletedNotification(null), 3000);
  }

  async function handleSaveAvatar() {
    if (isDemo) return;
    setIsSavingAvatar(true);
    try {
      await profileRepository.updateProfile(profile.id, { avatar: draftAvatar });
      setIsAvatarModalOpen(false);
    } catch (err) {
      console.warn("Failed to update avatar:", err);
    } finally {
      setIsSavingAvatar(false);
    }
  }

  return (
    <div className="space-y-6">
      {isDemo ? (
        <div className="flex flex-col gap-3 rounded-xl border border-primary/25 bg-accent/55 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-sm">
            <Sparkles className="size-4 text-primary" aria-hidden="true" />
            <span>
              <strong>Demo mode.</strong> Complete quests and explore—your real journey stays untouched.
            </span>
          </div>
          <Button size="sm" asChild>
            <Link href="/onboarding">
              Start your own
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>
      ) : null}

      {completedNotification ? (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-700 dark:text-emerald-400 animate-in fade-in-0">
          <Zap className="size-4 shrink-0 text-emerald-500" aria-hidden="true" />
          <span>{completedNotification}</span>
        </div>
      ) : null}

      {achievementNotification ? (
        <div className="flex items-center justify-between rounded-2xl border border-amber-500/40 bg-amber-500/15 p-4 text-xs font-medium text-amber-950 dark:text-amber-100 animate-in fade-in-0 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 font-bold">
              <Trophy className="size-5" aria-hidden="true" />
            </div>
            <div>
              <p className="font-bold text-amber-900 dark:text-amber-100">{achievementNotification}</p>
              <p className="text-[0.68rem] text-amber-800/80 dark:text-amber-300/80">
                A new wardrobe accessory is unlocked! Equip it anytime from your character customizer.
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setDraftAvatar(profile.avatar || defaultAvatarConfig);
              setIsAvatarModalOpen(true);
            }}
            className="h-8 border-amber-500/40 bg-card px-3 text-xs font-semibold text-foreground hover:bg-amber-500/10 shrink-0"
          >
            Open Wardrobe
          </Button>
        </div>
      ) : null}

      {/* Visual RPG Player Character Card */}
      <PlayerCard
        profile={isDemo ? { ...profile, level: displayLevel, totalXp } : profile}
        onEditCharacter={
          isDemo
            ? undefined
            : () => {
                setDraftAvatar(profile.avatar || defaultAvatarConfig);
                setIsAvatarModalOpen(true);
              }
        }
        isLevelingUp={isLevelingUp}
        activeRoleTag={currentGoal.roleTag}
      />

      {/* Parallel Goal Tracks Switcher */}
      <section className="rounded-2xl border bg-card p-4 shadow-xs sm:p-5" aria-label="Parallel Goal Tracks">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <Compass className="size-4 text-primary" aria-hidden="true" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Parallel Goal Tracks ({allGoals.length})
            </h2>
            <span className="hidden text-[0.68rem] text-muted-foreground sm:inline">
              · Switch focused quest or add concurrent role tracks
            </span>
          </div>

          {!isDemo && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setEditingGoal(null);
                setIsGoalModalOpen(true);
              }}
              className="h-7 gap-1.5 px-2.5 text-xs border-dashed text-primary hover:border-primary shrink-0"
            >
              <Plus className="size-3.5" />
              <span>New Parallel Goal</span>
            </Button>
          )}
        </div>

        {/* Scrollable Goal Tracks List */}
        <div className="mt-3.5 flex items-center gap-2.5 overflow-x-auto pb-1 scrollbar-none">
          {allGoals.map((g) => {
            const isFocused = g.id === currentGoal.id;
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => setSelectedGoalId(g.id)}
                className={`group flex shrink-0 items-center gap-2.5 rounded-xl border px-3.5 py-2 text-left transition-all ${
                  isFocused
                    ? "border-primary bg-primary/10 shadow-xs ring-1 ring-primary/30"
                    : "border-border/70 bg-background/60 hover:border-border hover:bg-background"
                }`}
              >
                <div
                  className={`grid size-6 place-items-center rounded-lg text-xs font-bold ${
                    g.isMain
                      ? "bg-primary text-primary-foreground shadow-xs"
                      : "bg-muted text-muted-foreground group-hover:text-foreground"
                  }`}
                >
                  {g.isMain ? "👑" : "🎯"}
                </div>

                <div className="min-w-0 max-w-48">
                  <div className="flex items-center gap-1.5">
                    <span className={`truncate text-xs font-semibold ${isFocused ? "text-foreground" : "text-muted-foreground group-hover:text-foreground"}`}>
                      {g.title}
                    </span>
                  </div>

                  <div className="mt-0.5 flex items-center gap-2 text-[0.65rem] text-muted-foreground">
                    {g.roleTag ? (
                      <span className="truncate rounded-md bg-accent/80 px-1 py-0.2 font-mono text-[0.6rem] text-accent-foreground">
                        {g.roleTag}
                      </span>
                    ) : null}
                    <span className="font-mono font-medium">{g.progress}%</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Edit Character Modal Dialog */}
      {isAvatarModalOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4 backdrop-blur-sm animate-in fade-in-0"
        >
          <div className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl border bg-card p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b pb-4">
              <div>
                <h2 className="text-xl font-bold tracking-tight">Customize Character</h2>
                <p className="text-xs text-muted-foreground">
                  Update your adventurer avatar appearance, hairstyle, and gear.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsAvatarModalOpen(false)}
                  disabled={isSavingAvatar}
                >
                  Cancel
                </Button>
                <Button
                  size="sm"
                  onClick={handleSaveAvatar}
                  disabled={isSavingAvatar}
                >
                  {isSavingAvatar ? "Saving..." : "Save Character"}
                </Button>
              </div>
            </div>

            <div className="mt-4">
              <AvatarCreator
                value={draftAvatar}
                onChange={setDraftAvatar}
                unlockedRewardIds={unlockedRewardIds}
              />
            </div>
          </div>
        </div>
      ) : null}

      {/* Focused Quest Hero Banner */}
      <div className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
        <section className="relative overflow-hidden rounded-3xl bg-foreground p-6 text-background shadow-sm dark:bg-card dark:text-card-foreground dark:border sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[0.68rem] font-bold uppercase tracking-[0.16em]">
              {currentGoal.isMain ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-2.5 py-0.5 text-primary-foreground shadow-xs">
                  <Swords className="size-3.5" aria-hidden="true" />
                  Primary Main Quest
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-background/20 px-2.5 py-0.5 text-background dark:bg-muted dark:text-foreground">
                  <Target className="size-3.5 text-primary" aria-hidden="true" />
                  Parallel Track
                </span>
              )}

              {currentGoal.roleTag ? (
                <span className="rounded-md border border-background/20 bg-background/10 px-2 py-0.5 text-[0.65rem] font-medium opacity-90 dark:border-border dark:bg-card">
                  {currentGoal.roleTag}
                </span>
              ) : null}

              {currentGoal.category ? (
                <span className="rounded-md border border-background/20 bg-background/10 px-2 py-0.5 text-[0.65rem] font-medium opacity-75 dark:border-border dark:bg-card">
                  {currentGoal.category}
                </span>
              ) : null}
            </div>

            <div className="flex items-center gap-2">
              {!isDemo && !currentGoal.isMain ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleSetAsMainQuest}
                  className="h-7 gap-1 border-background/25 bg-background/10 px-2 text-[0.7rem] text-background hover:bg-background/20 dark:border-border dark:bg-card dark:text-foreground"
                >
                  <Swords className="size-3 text-primary" />
                  Make Primary
                </Button>
              ) : null}

              {!isDemo ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setEditingGoal(currentGoal);
                    setIsGoalModalOpen(true);
                  }}
                  className="h-7 gap-1 border-background/25 bg-background/10 px-2 text-[0.7rem] text-background hover:bg-background/20 dark:border-border dark:bg-card dark:text-foreground"
                >
                  <Edit3 className="size-3" />
                  Edit Quest
                </Button>
              ) : null}

              <Link
                href={isDemo ? "/demo/goals" : "/goals"}
                className="inline-flex items-center gap-1 text-xs font-medium opacity-80 transition hover:opacity-100"
              >
                <span>Goals center</span>
                <ExternalLink className="size-3" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <h2 className="mt-4 max-w-lg text-2xl font-bold leading-tight sm:text-3xl">
            {currentGoal.title}
          </h2>
          <p className="mt-2.5 max-w-xl text-xs leading-relaxed opacity-75 sm:text-sm">
            {currentGoal.description}
          </p>

          <div className="mt-7">
            <div className="flex items-center justify-between text-xs font-medium">
              <span>Quest progress</span>
              <span className="font-mono font-bold">{currentGoal.progress}%</span>
            </div>
            <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-background/20 dark:bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all duration-300"
                style={{ width: `${currentGoal.progress}%` }}
              />
            </div>

            {!isDemo ? (
              <div className="mt-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleQuickBoostGoal}
                    disabled={currentGoal.progress >= 100}
                    className="rounded-lg border border-background/20 bg-background/10 px-3 py-1 font-mono text-xs font-medium transition hover:bg-background/20 disabled:opacity-40 dark:border-border dark:bg-card"
                  >
                    +10% Boost
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      const next = Math.min(100, currentGoal.progress + 25);
                      await updateGoalProgress(currentGoal.id, next);
                    }}
                    disabled={currentGoal.progress >= 100}
                    className="rounded-lg border border-background/20 bg-background/10 px-3 py-1 font-mono text-xs font-medium transition hover:bg-background/20 disabled:opacity-40 dark:border-border dark:bg-card"
                  >
                    +25% Boost
                  </button>
                </div>
                <Button size="sm" variant="outline" asChild className="h-7 text-xs border-background/20 bg-background/10 text-background hover:bg-background/20 dark:border-border dark:bg-card dark:text-foreground">
                  <Link href="/goals">
                    <Flag className="size-3" aria-hidden="true" />
                    Manage in Goals
                  </Link>
                </Button>
              </div>
            ) : null}
          </div>
        </section>

        {/* Stats Column */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
          <section className="flex flex-col justify-between rounded-2xl border bg-card p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Total XP Earned</p>
                <p className="mt-1 font-mono text-2xl font-bold tracking-tight">
                  {totalXp.toLocaleString()}
                </p>
              </div>
              <span className="grid size-10 place-items-center rounded-xl bg-accent text-accent-foreground">
                <Target className="size-5" aria-hidden="true" />
              </span>
            </div>
            <div className="mt-4 flex items-center gap-2 border-t pt-3 text-xs text-muted-foreground">
              <Trophy className="size-3.5 text-primary" aria-hidden="true" />
              <span>Quests Completed: {completedCount} / {displayTasks.length}</span>
            </div>
          </section>

          <section className="flex flex-col justify-between rounded-2xl border bg-card p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Weekly Target</p>
                <p className="mt-1 text-sm font-semibold capitalize">
                  {profile.weeklyTime.replace("-", "–")} hours / week
                </p>
              </div>
              <span className="grid size-10 place-items-center rounded-xl bg-accent text-accent-foreground">
                <Clock3 className="size-5" aria-hidden="true" />
              </span>
            </div>
            <div className="mt-4 flex items-center justify-between border-t pt-3 text-xs text-muted-foreground">
              <span>Goal tracking active</span>
              <Link href="/goals" className="font-medium text-primary hover:underline">
                View all goals →
              </Link>
            </div>
          </section>
        </div>
      </div>

      {/* Skills & Quests Grid */}
      <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
        {/* Skills */}
        <section className="rounded-2xl border bg-card p-5 shadow-xs sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-semibold">Core Skill Progression</h2>
                <Link
                  href={isDemo ? "/demo/skills" : "/skills"}
                  className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                >
                  <span>Skill Tree →</span>
                </Link>
              </div>
              <p className="text-xs text-muted-foreground">Your primary skill tree roots</p>
            </div>
            <Badge variant="outline" className="text-xs">
              {skills.length} Skills
            </Badge>
          </div>
          <div className="mt-5 space-y-4">
            {skills.map((skill) => (
              <div key={skill.id} className="rounded-xl border bg-background/50 p-3.5">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="font-semibold text-foreground">{skill.name}</span>
                  <span className="rounded-md bg-accent px-2 py-0.5 font-mono text-xs font-bold text-accent-foreground">
                    Lv.{skill.level}
                  </span>
                </div>
                <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">
                  {skill.description}
                </p>
                <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${skill.progress}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Quests (Interactive!) */}
        <section className="rounded-2xl border bg-card p-5 shadow-xs sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-semibold">Today&apos;s Quests</h2>
                <Link
                  href={isDemo ? "/demo/quests" : "/quests"}
                  className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                >
                  <span>All quests →</span>
                </Link>
              </div>
              <p className="text-xs text-muted-foreground">
                Click the checkmark to complete and earn XP
              </p>
            </div>
            <Badge variant="accent" className="font-mono text-xs">
              {displayTasks.filter((t) => t.status === "todo").length} Ready
            </Badge>
          </div>

          <div className="mt-5 divide-y">
            {displayTasks.map((task) => {
              const isTaskDone = task.status === "completed";
              return (
                <div
                  key={task.id}
                  className="flex items-center gap-3 py-3.5 first:pt-1 last:pb-0"
                >
                  <button
                    type="button"
                    onClick={() => handleToggleTask(task)}
                    disabled={isTaskDone}
                    className={`grid size-8 shrink-0 place-items-center rounded-lg border transition ${
                      isTaskDone
                        ? "border-emerald-500 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                        : "border-border bg-background text-muted-foreground hover:border-primary hover:text-primary"
                    }`}
                    aria-label={`Mark "${task.title}" as complete`}
                  >
                    <CheckCircle2 className="size-4" aria-hidden="true" />
                  </button>

                  <div className="min-w-0 flex-1">
                    <p
                      className={`truncate text-sm font-medium transition ${
                        isTaskDone
                          ? "line-through text-muted-foreground"
                          : "text-foreground"
                      }`}
                    >
                      {task.title}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Clock3 className="size-3" aria-hidden="true" />
                      <span>{task.estimatedMinutes} min</span>
                      {task.description ? <span>· {task.description}</span> : null}
                    </p>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 font-mono text-[0.68rem] font-bold transition ${
                      isTaskDone
                        ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                        : "bg-accent text-accent-foreground"
                    }`}
                  >
                    {isTaskDone ? "Done" : `+${task.xpReward} XP`}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* In-place Goal Creator / Editor Dialog */}
      <GoalFormModal
        isOpen={isGoalModalOpen}
        onClose={() => setIsGoalModalOpen(false)}
        onSubmit={handleGoalSubmit}
        initialGoal={editingGoal}
      />
    </div>
  );
}

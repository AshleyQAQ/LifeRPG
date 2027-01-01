"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Compass, Flag, Plus, Sparkles, Swords } from "lucide-react";

import { GoalCard } from "@/components/goals/goal-card";
import { GoalFormModal } from "@/components/goals/goal-form-modal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useGoals } from "@/hooks/use-goals";
import { useJourney } from "@/hooks/use-journey";
import { demoJourney } from "@/lib/demo-journey";
import type { Goal } from "@/types/journey";

export function GoalsManager({ isDemo = false }: { isDemo?: boolean }) {
  const journey = useJourney(!isDemo);
  const {
    goals,
    mainGoal,
    isLoading,
    addGoal,
    updateGoal,
    updateProgress,
    setMainGoal,
    deleteGoal,
  } = useGoals(!isDemo);

  const [activeTab, setActiveTab] = useState<"all" | "active" | "completed">("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);

  const displayGoals = useMemo(() => {
    return isDemo ? [demoJourney.mainGoal] : goals;
  }, [isDemo, goals]);
  const currentMainGoal = isDemo ? demoJourney.mainGoal : mainGoal;

  const filteredGoals = useMemo(() => {
    return displayGoals.filter((goal) => {
      if (activeTab === "active") return goal.status !== "completed" && goal.progress < 100;
      if (activeTab === "completed") return goal.status === "completed" || goal.progress >= 100;
      return true;
    });
  }, [displayGoals, activeTab]);

  const sideGoals = useMemo(() => {
    return filteredGoals.filter((g) => g.id !== currentMainGoal?.id);
  }, [filteredGoals, currentMainGoal]);

  function handleOpenCreate() {
    setEditingGoal(null);
    setModalOpen(true);
  }

  function handleOpenEdit(goal: Goal) {
    setEditingGoal(goal);
    setModalOpen(true);
  }

  async function handleModalSubmit(values: {
    title: string;
    description: string;
    progress: number;
    status: "active" | "completed" | "archived";
    isMain: boolean;
    category?: string;
    targetDate?: string;
  }) {
    if (editingGoal) {
      await updateGoal(editingGoal.id, values);
    } else {
      await addGoal(values);
    }
  }

  if (!isDemo && !journey && !isLoading) {
    return (
      <section className="grid min-h-[30rem] place-items-center rounded-2xl border border-dashed bg-card/50 p-8 text-center">
        <div>
          <span className="mx-auto grid size-12 place-items-center rounded-xl bg-accent text-accent-foreground">
            <Compass className="size-6" aria-hidden="true" />
          </span>
          <h1 className="mt-5 text-2xl font-semibold tracking-tight">Your journey has not started yet</h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Complete the onboarding first to set up your profile and primary goal.
          </p>
          <Button className="mt-6" asChild>
            <Link href="/onboarding">
              Start Your Journey
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </section>
    );
  }

  return (
    <div className="space-y-8">
      {isDemo ? (
        <div className="flex flex-col gap-3 rounded-xl border border-primary/25 bg-accent/55 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-sm">
            <Sparkles className="size-4 text-primary" aria-hidden="true" />
            <span><strong>Demo mode.</strong> Viewing demo goals. Your real data stays untouched.</span>
          </div>
          <Button size="sm" asChild>
            <Link href="/onboarding">
              Start your own
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>
      ) : null}

      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-primary">Quest Command Center</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">Goals &amp; Missions</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Track your Main Quest and side missions as measurable leveling milestones.
          </p>
        </div>

        {!isDemo ? (
          <Button onClick={handleOpenCreate} className="gap-2 self-start sm:self-auto">
            <Plus className="size-4" aria-hidden="true" />
            New Goal
          </Button>
        ) : null}
      </header>

      {/* Main Quest Highlight Section */}
      {currentMainGoal ? (
        <section className="relative overflow-hidden rounded-3xl bg-foreground p-6 text-background shadow-md dark:bg-card dark:text-foreground dark:border sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Badge variant="default" className="gap-1.5 bg-primary px-3 py-1 font-mono text-xs font-bold text-primary-foreground">
                <Swords className="size-3.5" aria-hidden="true" />
                PRIMARY MAIN QUEST
              </Badge>
              {currentMainGoal.category ? (
                <Badge variant="secondary" className="text-xs">
                  {currentMainGoal.category}
                </Badge>
              ) : null}
            </div>

            {!isDemo ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleOpenEdit(currentMainGoal)}
                className="h-8 border-background/20 bg-background/10 text-xs text-background hover:bg-background/20 dark:border-border dark:bg-card dark:text-foreground"
              >
                Edit Main Quest
              </Button>
            ) : null}
          </div>

          <div className="mt-5 max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {currentMainGoal.title}
            </h2>
            {currentMainGoal.description ? (
              <p className="mt-2 text-sm leading-relaxed opacity-75">
                {currentMainGoal.description}
              </p>
            ) : null}
          </div>

          <div className="mt-8 rounded-2xl bg-background/10 p-5 backdrop-blur-sm dark:bg-muted/40">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium opacity-80">Completion Progress</span>
              <span className="font-mono text-base font-bold">{currentMainGoal.progress}%</span>
            </div>
            <div className="mt-2.5 h-3 overflow-hidden rounded-full bg-background/20 dark:bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all duration-300"
                style={{ width: `${currentMainGoal.progress}%` }}
              />
            </div>

            {!isDemo ? (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="text-xs opacity-75">Quick boost:</span>
                <button
                  type="button"
                  onClick={() => updateProgress(currentMainGoal.id, Math.min(100, currentMainGoal.progress + 10))}
                  className="rounded-lg border border-background/20 bg-background/10 px-2.5 py-1 text-xs font-medium transition hover:bg-background/20 dark:border-border dark:bg-card"
                >
                  +10%
                </button>
                <button
                  type="button"
                  onClick={() => updateProgress(currentMainGoal.id, Math.min(100, currentMainGoal.progress + 25))}
                  className="rounded-lg border border-background/20 bg-background/10 px-2.5 py-1 text-xs font-medium transition hover:bg-background/20 dark:border-border dark:bg-card"
                >
                  +25%
                </button>
                {currentMainGoal.progress < 100 ? (
                  <button
                    type="button"
                    onClick={() => updateProgress(currentMainGoal.id, 100)}
                    className="rounded-lg bg-emerald-500/20 px-2.5 py-1 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/30 dark:text-emerald-400"
                  >
                    Mark 100% Complete
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      {/* Tabs / Filter */}
      <section className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 border-b pb-2 sm:border-0 sm:pb-0">
            <span className="text-sm font-semibold">Side Quests &amp; Sub-goals</span>
            <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
              {sideGoals.length}
            </span>
          </div>

          <div className="flex rounded-lg border bg-muted/40 p-1 text-xs font-medium">
            <button
              type="button"
              onClick={() => setActiveTab("all")}
              className={`rounded-md px-3 py-1 transition ${
                activeTab === "all" ? "bg-background shadow-xs text-foreground font-semibold" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              All ({displayGoals.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("active")}
              className={`rounded-md px-3 py-1 transition ${
                activeTab === "active" ? "bg-background shadow-xs text-foreground font-semibold" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Active
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("completed")}
              className={`rounded-md px-3 py-1 transition ${
                activeTab === "completed" ? "bg-background shadow-xs text-foreground font-semibold" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Completed
            </button>
          </div>
        </div>

        {sideGoals.length === 0 ? (
          <div className="grid min-h-[14rem] place-items-center rounded-2xl border border-dashed bg-card/30 p-8 text-center">
            <div>
              <span className="mx-auto grid size-10 place-items-center rounded-xl bg-accent text-accent-foreground">
                <Flag className="size-5" aria-hidden="true" />
              </span>
              <p className="mt-3 text-sm font-semibold">No side goals in this view</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Break your big ambition into smaller milestones or create additional tracks.
              </p>
              {!isDemo ? (
                <Button size="sm" variant="outline" onClick={handleOpenCreate} className="mt-4 gap-1.5">
                  <Plus className="size-3.5" aria-hidden="true" />
                  Add a Side Quest
                </Button>
              ) : null}
            </div>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {sideGoals.map((goal) => (
              <GoalCard
                key={goal.id}
                goal={goal}
                onEdit={handleOpenEdit}
                onDelete={deleteGoal}
                onSetMain={setMainGoal}
                onUpdateProgress={updateProgress}
              />
            ))}
          </div>
        )}
      </section>

      {/* Goal Form Modal */}
      <GoalFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleModalSubmit}
        initialGoal={editingGoal}
      />
    </div>
  );
}


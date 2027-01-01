"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Filter,
  Plus,
  Search,
  Sparkles,
  Zap,
} from "lucide-react";

import { QuestCard } from "@/components/quests/quest-card";
import { QuestFormModal, type QuestFormValues } from "@/components/quests/quest-form-modal";
import { QuestStatsBanner } from "@/components/quests/quest-stats-banner";
import { AiQuestGeneratorModal } from "@/components/ai/ai-quest-generator-modal";
import { Button } from "@/components/ui/button";
import { calculateLevelFromXp } from "@/data/repositories/profile-repository";
import { useGoals } from "@/hooks/use-goals";
import { useJourney } from "@/hooks/use-journey";
import { useQuests } from "@/hooks/use-quests";
import { useSkills } from "@/hooks/use-skills";
import { demoJourney } from "@/lib/demo-journey";
import type { Goal, Profile, Quest, Skill } from "@/types/journey";

type QuestTab = "all" | "todo" | "in_progress" | "completed";

export function QuestsManager({ isDemo = false }: { isDemo?: boolean }) {
  const journey = useJourney(!isDemo);
  const {
    quests: storedQuests,
    isLoading: isQuestsLoading,
    addQuest,
    updateQuest,
    updateStatus,
    completeQuest,
    deleteQuest,
  } = useQuests(!isDemo);
  const { goals: storedGoals } = useGoals(!isDemo);
  const { skills: storedSkills } = useSkills(!isDemo);

  // In-memory demo state for isolated demo interactions
  const [demoTasks, setDemoTasks] = useState<Quest[]>(() =>
    demoJourney.tasks.map((t) => ({ ...t })),
  );
  const [demoProfile, setDemoProfile] = useState<Profile>(() => ({
    ...demoJourney.profile,
  }));
  const [demoSkills, setDemoSkills] = useState<Skill[]>(() =>
    demoJourney.skills.map((s) => ({ ...s })),
  );
  const [demoGoals, setDemoGoals] = useState<Goal[]>(() => [
    { ...demoJourney.mainGoal },
  ]);

  // Tab and filter controls
  const [activeTab, setActiveTab] = useState<QuestTab>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGoalId, setSelectedGoalId] = useState<string>("all");
  const [selectedSkillId, setSelectedSkillId] = useState<string>("all");

  // Modal dialog state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingQuest, setEditingQuest] = useState<Quest | null>(null);
  const [aiModalOpen, setAiModalOpen] = useState(false);

  // Completion toast message
  const [celebrationToast, setCelebrationToast] = useState<{
    text: string;
    xp: number;
    newLevel?: number;
  } | null>(null);

  // Active data sources based on demo vs real mode
  const currentProfile = isDemo ? demoProfile : journey?.profile;
  const currentQuests = isDemo ? demoTasks : storedQuests;
  const currentGoals = isDemo ? demoGoals : storedGoals;
  const currentSkills = isDemo ? demoSkills : storedSkills;

  // Goals and skills lookup map for quick rendering
  const goalsMap = useMemo(() => {
    const map = new Map<string, Goal>();
    currentGoals.forEach((g) => map.set(g.id, g));
    return map;
  }, [currentGoals]);

  const skillsMap = useMemo(() => {
    const map = new Map<string, Skill>();
    currentSkills.forEach((s) => map.set(s.id, s));
    return map;
  }, [currentSkills]);

  // Filtered quests
  const filteredQuests = useMemo(() => {
    return currentQuests.filter((quest) => {
      // Tab filter
      if (activeTab === "todo" && quest.status !== "todo") return false;
      if (activeTab === "in_progress" && quest.status !== "in_progress") return false;
      if (activeTab === "completed" && quest.status !== "completed") return false;

      // Goal filter
      if (selectedGoalId !== "all" && quest.goalId !== selectedGoalId) return false;

      // Skill filter
      if (selectedSkillId !== "all" && quest.skillId !== selectedSkillId) return false;

      // Search query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesTitle = quest.title.toLowerCase().includes(query);
        const matchesDesc = quest.description?.toLowerCase().includes(query);
        if (!matchesTitle && !matchesDesc) return false;
      }

      return true;
    });
  }, [currentQuests, activeTab, selectedGoalId, selectedSkillId, searchQuery]);

  // Counts for tabs
  const counts = useMemo(() => {
    return {
      all: currentQuests.length,
      todo: currentQuests.filter((q) => q.status === "todo").length,
      in_progress: currentQuests.filter((q) => q.status === "in_progress").length,
      completed: currentQuests.filter((q) => q.status === "completed").length,
    };
  }, [currentQuests]);

  function handleOpenCreate() {
    setEditingQuest(null);
    setModalOpen(true);
  }

  function handleOpenEdit(quest: Quest) {
    setEditingQuest(quest);
    setModalOpen(true);
  }

  async function handleModalSubmit(values: QuestFormValues) {
    if (isDemo) {
      if (editingQuest) {
        setDemoTasks((prev) =>
          prev.map((q) => (q.id === editingQuest.id ? { ...q, ...values } : q)),
        );
      } else {
        const newDemoQuest: Quest = {
          ...values,
          id: `demo-quest-${Date.now()}`,
          profileId: demoProfile.id,
          createdAt: new Date().toISOString(),
        };
        setDemoTasks((prev) => [newDemoQuest, ...prev]);
      }
      return;
    }

    if (editingQuest) {
      await updateQuest(editingQuest.id, values);
    } else {
      await addQuest(values);
    }
  }

  async function handleCompleteQuest(quest: Quest) {
    if (quest.status === "completed") return;

    if (isDemo) {
      // Advance in-memory demo stats
      const newTotalXp = demoProfile.totalXp + quest.xpReward;
      const newLevel = calculateLevelFromXp(newTotalXp);
      const leveledUp = newLevel > demoProfile.level;

      setDemoProfile((prev) => ({
        ...prev,
        totalXp: newTotalXp,
        level: newLevel,
      }));

      setDemoTasks((prev) =>
        prev.map((t) =>
          t.id === quest.id
            ? { ...t, status: "completed", completedAt: new Date().toISOString() }
            : t,
        ),
      );

      // Boost linked demo skill
      if (quest.skillId) {
        setDemoSkills((prev) =>
          prev.map((s) =>
            s.id === quest.skillId
              ? { ...s, progress: Math.min(100, s.progress + 15) }
              : s,
          ),
        );
      }

      // Boost linked demo goal
      if (quest.goalId) {
        setDemoGoals((prev) =>
          prev.map((g) =>
            g.id === quest.goalId
              ? { ...g, progress: Math.min(100, g.progress + 5) }
              : g,
          ),
        );
      }

      setCelebrationToast({
        text: `Quest completed: ${quest.title}`,
        xp: quest.xpReward,
        newLevel: leveledUp ? newLevel : undefined,
      });
      return;
    }

    const result = await completeQuest(quest.id);
    const leveledUp =
      currentProfile && result.newLevel > (currentProfile.level ?? 1);

    setCelebrationToast({
      text: `Quest completed: ${quest.title}`,
      xp: result.xpEarned,
      newLevel: leveledUp ? result.newLevel : undefined,
    });
  }

  async function handleUpdateStatus(id: string, status: Quest["status"]) {
    if (isDemo) {
      setDemoTasks((prev) =>
        prev.map((q) => (q.id === id ? { ...q, status } : q)),
      );
      return;
    }
    await updateStatus(id, status);
  }

  async function handleDeleteQuest(id: string) {
    if (isDemo) {
      setDemoTasks((prev) => prev.filter((q) => q.id !== id));
      return;
    }
    await deleteQuest(id);
  }

  async function handleAddAiQuests(
    newQuests: Array<{
      title: string;
      description: string;
      estimatedMinutes: number;
      xpReward: number;
      skillId?: string;
      goalId?: string;
    }>,
  ) {
    if (isDemo) {
      const createdDemoTasks: Quest[] = newQuests.map((q) => ({
        id: `demo-ai-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        profileId: demoProfile.id,
        title: q.title,
        description: q.description,
        estimatedMinutes: q.estimatedMinutes,
        xpReward: q.xpReward,
        status: "todo",
        skillId: q.skillId,
        goalId: q.goalId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }));
      setDemoTasks((prev) => [...createdDemoTasks, ...prev]);
    } else {
      for (const q of newQuests) {
        await addQuest({
          title: q.title,
          description: q.description,
          estimatedMinutes: q.estimatedMinutes,
          xpReward: q.xpReward,
          status: "todo",
          skillId: q.skillId,
          goalId: q.goalId,
        });
      }
    }

    setCelebrationToast({
      text: `Added ${newQuests.length} AI-generated tactical quests to your mission log!`,
      xp: newQuests.reduce((sum, q) => sum + q.xpReward, 0),
    });
  }

  if (!isDemo && !journey && !isQuestsLoading) {
    return (
      <section className="grid min-h-[30rem] place-items-center rounded-2xl border border-dashed bg-card/50 p-8 text-center">
        <div>
          <span className="mx-auto grid size-12 place-items-center rounded-xl bg-accent text-accent-foreground">
            <Compass className="size-6" aria-hidden="true" />
          </span>
          <h1 className="mt-5 text-2xl font-semibold tracking-tight">
            Your journey has not started yet
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Complete the onboarding first to set up your profile and starter quests.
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
    <div className="space-y-7">
      {/* Demo Banner */}
      {isDemo ? (
        <div className="flex flex-col gap-3 rounded-xl border border-primary/25 bg-accent/55 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-sm">
            <Sparkles className="size-4 text-primary" aria-hidden="true" />
            <span>
              <strong>Demo mode.</strong> You can complete, edit, and add quests. Your local data stays completely isolated.
            </span>
          </div>
          <Button size="sm" asChild>
            <Link href="/onboarding">
              Start your own journey
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>
      ) : null}

      {/* Celebration Alert Toast */}
      {celebrationToast ? (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-800 dark:text-emerald-200 animate-in fade-in-0 slide-in-from-top-2"
        >
          <div className="flex items-center gap-2.5">
            <span className="grid size-6 place-items-center rounded-full bg-emerald-500 text-white">
              <CheckCircle2 className="size-4" />
            </span>
            <span>
              <strong>+{celebrationToast.xp} XP Earned!</strong> {celebrationToast.text}
              {celebrationToast.newLevel ? (
                <span className="ml-2 font-bold text-primary">
                  ★ LEVEL UP! You reached Level {celebrationToast.newLevel}!
                </span>
              ) : null}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setCelebrationToast(null)}
            className="text-xs font-semibold opacity-70 hover:opacity-100"
          >
            Dismiss
          </button>
        </div>
      ) : null}

      {/* Header */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-primary">Mission Log &amp; Tasks</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">
            Quests &amp; Operations
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Execute real-world daily quests to harvest XP, level up your character, and power your skill progression.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <Button
            variant="outline"
            onClick={() => setAiModalOpen(true)}
            className="gap-2"
          >
            <Sparkles className="size-4 text-primary" aria-hidden="true" />
            AI Quest Generator
          </Button>

          <Button onClick={handleOpenCreate} className="gap-2">
            <Plus className="size-4" aria-hidden="true" />
            New Quest
          </Button>
        </div>
      </header>

      {/* Stats Banner */}
      <QuestStatsBanner profile={currentProfile} quests={currentQuests} />

      {/* Filters and Controls */}
      <div className="flex flex-col gap-4 rounded-2xl border bg-card p-4 shadow-xs sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Tabs */}
          <div className="flex overflow-x-auto rounded-xl border bg-muted/40 p-1 text-xs font-medium">
            <button
              type="button"
              onClick={() => setActiveTab("all")}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition ${
                activeTab === "all"
                  ? "bg-background font-semibold text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <span>All Quests</span>
              <span className="font-mono text-[0.68rem] opacity-75">({counts.all})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("todo")}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition ${
                activeTab === "todo"
                  ? "bg-background font-semibold text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <span>Ready (Todo)</span>
              <span className="font-mono text-[0.68rem] opacity-75">({counts.todo})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("in_progress")}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition ${
                activeTab === "in_progress"
                  ? "bg-background font-semibold text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <span>In Progress</span>
              <span className="font-mono text-[0.68rem] opacity-75">({counts.in_progress})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("completed")}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition ${
                activeTab === "completed"
                  ? "bg-background font-semibold text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <span>Completed Log</span>
              <span className="font-mono text-[0.68rem] opacity-75">({counts.completed})</span>
            </button>
          </div>

          {/* Search bar */}
          <div className="relative min-w-[220px]">
            <Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search quests..."
              className="w-full rounded-lg border bg-background py-1.5 pl-9 pr-3 text-xs shadow-xs transition placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
        </div>

        {/* Dropdown Filters (Goal & Skill) */}
        <div className="flex flex-wrap items-center gap-2.5 border-t pt-3 text-xs">
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <Filter className="size-3.5" />
            <span>Filter by:</span>
          </div>

          {/* Goal Filter */}
          <select
            value={selectedGoalId}
            onChange={(e) => setSelectedGoalId(e.target.value)}
            className="rounded-lg border bg-background px-2.5 py-1 text-xs font-medium shadow-xs focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            aria-label="Filter quests by goal"
          >
            <option value="all">All Goals</option>
            {currentGoals.map((g) => (
              <option key={g.id} value={g.id}>
                {g.title}
              </option>
            ))}
          </select>

          {/* Skill Filter */}
          <select
            value={selectedSkillId}
            onChange={(e) => setSelectedSkillId(e.target.value)}
            className="rounded-lg border bg-background px-2.5 py-1 text-xs font-medium shadow-xs focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            aria-label="Filter quests by skill"
          >
            <option value="all">All Skills</option>
            {currentSkills.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} (Lv.{s.level})
              </option>
            ))}
          </select>

          {(selectedGoalId !== "all" || selectedSkillId !== "all" || searchQuery) && (
            <button
              type="button"
              onClick={() => {
                setSelectedGoalId("all");
                setSelectedSkillId("all");
                setSearchQuery("");
              }}
              className="text-xs font-medium text-primary hover:underline ml-auto"
            >
              Reset filters
            </button>
          )}
        </div>
      </div>

      {/* Quests List */}
      <section className="space-y-3">
        {filteredQuests.length === 0 ? (
          <div className="grid min-h-[16rem] place-items-center rounded-2xl border border-dashed bg-card/40 p-8 text-center">
            <div>
              <span className="mx-auto grid size-12 place-items-center rounded-xl bg-accent text-accent-foreground">
                <Zap className="size-6 text-primary" aria-hidden="true" />
              </span>
              <h2 className="mt-4 text-base font-semibold">No quests found</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                {searchQuery || selectedGoalId !== "all" || selectedSkillId !== "all"
                  ? "Try clearing your filters or search keywords."
                  : activeTab === "completed"
                    ? "Complete active quests to build your achievement log!"
                    : "Create a quest to earn XP and level up your character."}
              </p>
              <Button
                size="sm"
                variant="outline"
                onClick={handleOpenCreate}
                className="mt-4 gap-1.5"
              >
                <Plus className="size-3.5" aria-hidden="true" />
                Add a Quest
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-2">
            {filteredQuests.map((quest) => (
              <QuestCard
                key={quest.id}
                quest={quest}
                linkedGoal={quest.goalId ? goalsMap.get(quest.goalId) : null}
                linkedSkill={quest.skillId ? skillsMap.get(quest.skillId) : null}
                onComplete={handleCompleteQuest}
                onUpdateStatus={handleUpdateStatus}
                onEdit={handleOpenEdit}
                onDelete={handleDeleteQuest}
              />
            ))}
          </div>
        )}
      </section>

      {/* Quest Modal */}
      <QuestFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleModalSubmit}
        initialQuest={editingQuest}
        availableGoals={currentGoals}
        availableSkills={currentSkills}
      />

      {/* AI Quest Generator Modal */}
      <AiQuestGeneratorModal
        isOpen={aiModalOpen}
        onClose={() => setAiModalOpen(false)}
        onAddQuests={handleAddAiQuests}
        activeGoals={currentGoals}
        skills={currentSkills}
        currentLevel={currentProfile?.level ?? 1}
        recentTasks={currentQuests}
        isDemo={isDemo}
      />
    </div>
  );
}

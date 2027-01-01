"use client";

import { useCallback, useMemo, useState } from "react";
import {
  AlertCircle,
  BarChart2,
  Layers,
  Plus,
  Sparkles,
  Trophy,
  Waypoints,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { SkillFormModal, type SkillFormValues } from "@/components/skills/skill-form-modal";
import { SkillInspector } from "@/components/skills/skill-inspector";
import { SkillListView } from "@/components/skills/skill-list-view";
import { SkillTreeView } from "@/components/skills/skill-tree-view";
import { useJourney } from "@/hooks/use-journey";
import { useSkills } from "@/hooks/use-skills";
import { demoJourney } from "@/lib/demo-journey";
import { cn } from "@/lib/utils";
import type { Skill } from "@/types/journey";

export interface SkillTreeManagerProps {
  isDemo?: boolean;
}

export function SkillTreeManager({ isDemo = false }: SkillTreeManagerProps) {
  const journey = useJourney(!isDemo);
  const liveSkillsHook = useSkills(!isDemo);

  // Demo mode local state to avoid writing to IndexedDB
  const [demoSkills, setDemoSkills] = useState<Skill[]>(demoJourney.skills);

  const skills = isDemo ? demoSkills : liveSkillsHook.skills;
  const isLoading = !isDemo && liveSkillsHook.isLoading;

  const [viewMode, setViewMode] = useState<"tree" | "list">("tree");
  const [selectedSkillId, setSelectedSkillId] = useState<string | null>(
    isDemo ? (demoJourney.skills[0]?.id ?? null) : null,
  );

  // Modal state
  const [modalConfig, setModalConfig] = useState<{
    isOpen: boolean;
    initialSkill?: Skill | null;
    parentSkillId?: string;
  }>({
    isOpen: false,
    initialSkill: null,
    parentSkillId: undefined,
  });

  // Selected skill details
  const selectedSkill = useMemo(
    () => skills.find((s) => s.id === selectedSkillId) ?? null,
    [skills, selectedSkillId],
  );

  const parentSkill = useMemo(
    () => (selectedSkill?.parentSkillId ? skills.find((s) => s.id === selectedSkill.parentSkillId) ?? null : null),
    [skills, selectedSkill],
  );

  const childSkills = useMemo(
    () => (selectedSkill ? skills.filter((s) => s.parentSkillId === selectedSkill.id) : []),
    [skills, selectedSkill],
  );

  // Quests related to goal or skills
  const quests = isDemo ? demoJourney.tasks : (journey?.tasks ?? []);

  // Stats calculation
  const stats = useMemo(() => {
    const total = skills.length;
    const mastered = skills.filter((s) => s.status === "mastered" || s.progress >= 100 || s.level >= 5).length;
    const learning = total - mastered;
    const avgLevel = total > 0 ? (skills.reduce((sum, s) => sum + s.level, 0) / total).toFixed(1) : "0";

    return { total, mastered, learning, avgLevel };
  }, [skills]);

  // Skill mutations
  const handleAddSkill = useCallback(
    async (values: SkillFormValues) => {
      if (isDemo) {
        const newSkill: Skill = {
          ...values,
          id: `demo-${crypto.randomUUID().slice(0, 8)}`,
          profileId: "demo-profile",
          createdAt: new Date().toISOString(),
        };
        setDemoSkills((prev) => [...prev, newSkill]);
        setSelectedSkillId(newSkill.id);
        return;
      }

      await liveSkillsHook.addSkill(values);
    },
    [isDemo, liveSkillsHook],
  );

  const handleUpdateSkill = useCallback(
    async (id: string, updates: Partial<Skill>) => {
      if (isDemo) {
        setDemoSkills((prev) =>
          prev.map((s) => (s.id === id ? { ...s, ...updates, updatedAt: new Date().toISOString() } : s)),
        );
        return;
      }

      await liveSkillsHook.updateSkill(id, updates);
    },
    [isDemo, liveSkillsHook],
  );

  const handleUpdateProgress = useCallback(
    async (id: string, progress: number) => {
      if (isDemo) {
        const clamped = Math.max(0, Math.min(100, progress));
        setDemoSkills((prev) =>
          prev.map((s) =>
            s.id === id
              ? {
                  ...s,
                  progress: clamped,
                  status: clamped >= 100 ? "mastered" : s.status,
                  updatedAt: new Date().toISOString(),
                }
              : s,
          ),
        );
        return;
      }

      await liveSkillsHook.updateProgress(id, progress);
    },
    [isDemo, liveSkillsHook],
  );

  const handleLevelUp = useCallback(
    async (id: string) => {
      if (isDemo) {
        setDemoSkills((prev) =>
          prev.map((s) => {
            if (s.id !== id) return s;
            const newLevel = s.level + 1;
            return {
              ...s,
              level: newLevel,
              status: newLevel >= 5 ? "mastered" : s.status,
              updatedAt: new Date().toISOString(),
            };
          }),
        );
        return;
      }

      await liveSkillsHook.levelUp(id);
    },
    [isDemo, liveSkillsHook],
  );

  const handleToggleMastered = useCallback(
    async (id: string) => {
      const target = skills.find((s) => s.id === id);
      if (!target) return;
      const isCurrentlyMastered = target.status === "mastered" || target.progress >= 100;
      if (isCurrentlyMastered) {
        await handleUpdateSkill(id, { status: "learning", progress: 50 });
      } else {
        await handleUpdateSkill(id, { status: "mastered", progress: 100 });
      }
    },
    [skills, handleUpdateSkill],
  );

  const handleDeleteSkill = useCallback(
    async (id: string) => {
      if (isDemo) {
        setDemoSkills((prev) =>
          prev
            .filter((s) => s.id !== id)
            .map((s) => (s.parentSkillId === id ? { ...s, parentSkillId: undefined } : s)),
        );
        setSelectedSkillId((curr) => (curr === id ? null : curr));
        return;
      }

      await liveSkillsHook.deleteSkill(id);
      setSelectedSkillId((curr) => (curr === id ? null : curr));
    },
    [isDemo, liveSkillsHook],
  );

  const handleSelectSkill = useCallback((skill: Skill) => {
    setSelectedSkillId(skill.id);
  }, []);

  const handleQuickBoost = useCallback(
    (id: string, amount = 10) => {
      const target = skills.find((s) => s.id === id);
      const current = target?.progress ?? 0;
      handleUpdateProgress(id, current + amount);
    },
    [skills, handleUpdateProgress],
  );

  function openCreateModal(parentSkillId?: string) {
    setModalConfig({
      isOpen: true,
      initialSkill: null,
      parentSkillId,
    });
  }

  function openEditModal(skill: Skill) {
    setModalConfig({
      isOpen: true,
      initialSkill: skill,
      parentSkillId: skill.parentSkillId,
    });
  }

  return (
    <div className="space-y-6">
      {/* Demo Warning Banner */}
      {isDemo && (
        <div className="flex items-center gap-2.5 rounded-xl border border-warning/30 bg-warning/10 px-4 py-2.5 text-xs text-warning-foreground">
          <AlertCircle className="size-4 shrink-0 text-warning" />
          <span>
            <strong>Demo Mode:</strong> You are exploring a simulated skill tree. Changes are kept in memory and won&apos;t overwrite your personal data.
          </span>
        </div>
      )}

      {/* Top Header & Actions */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Skill Tree
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Map your competencies, grow branch abilities, and track real-world masteries.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* View mode switcher */}
          <div className="flex items-center rounded-xl border bg-card p-1 shadow-2xs">
            <button
              type="button"
              onClick={() => setViewMode("tree")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition",
                viewMode === "tree"
                  ? "bg-accent text-accent-foreground font-semibold shadow-xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Waypoints className="size-3.5" />
              Canvas Graph
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition",
                viewMode === "list"
                  ? "bg-accent text-accent-foreground font-semibold shadow-xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Layers className="size-3.5" />
              Hierarchical List
            </button>
          </div>

          <Button
            type="button"
            onClick={() => openCreateModal()}
            className="inline-flex items-center gap-1.5"
          >
            <Plus className="size-4" />
            Add Skill Pillar
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border bg-card p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Total Skills</span>
            <Waypoints className="size-4 text-muted-foreground/60" />
          </div>
          <div className="mt-2 text-2xl font-bold text-foreground">{stats.total}</div>
        </div>

        <div className="rounded-2xl border bg-card p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-amber-600 dark:text-amber-400">
            <span>Mastered</span>
            <Trophy className="size-4 text-amber-500" />
          </div>
          <div className="mt-2 text-2xl font-bold text-foreground">{stats.mastered}</div>
        </div>

        <div className="rounded-2xl border bg-card p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-primary">
            <span>In Progress</span>
            <Sparkles className="size-4 text-primary" />
          </div>
          <div className="mt-2 text-2xl font-bold text-foreground">{stats.learning}</div>
        </div>

        <div className="rounded-2xl border bg-card p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Avg Level</span>
            <BarChart2 className="size-4 text-muted-foreground/60" />
          </div>
          <div className="mt-2 text-2xl font-bold text-foreground">Lv.{stats.avgLevel}</div>
        </div>
      </div>

      {/* Main Workspace Layout */}
      {isLoading ? (
        <div className="flex h-96 items-center justify-center rounded-2xl border bg-card">
          <p className="text-sm text-muted-foreground">Loading skill tree...</p>
        </div>
      ) : skills.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed bg-card/50 p-12 text-center">
          <Waypoints className="size-12 stroke-[1.25] text-muted-foreground/40 mb-3" />
          <h3 className="text-base font-semibold text-foreground">No Skills Planted Yet</h3>
          <p className="mt-1 text-xs text-muted-foreground max-w-sm">
            Plant your first skill pillar to begin branching your tree of mastery.
          </p>
          <Button
            type="button"
            onClick={() => openCreateModal()}
            className="mt-4 inline-flex items-center gap-1.5"
          >
            <Plus className="size-4" />
            Add First Skill
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
          {/* Main Visual/List Area */}
          <div className="flex-1 min-w-0">
            {viewMode === "tree" ? (
              <SkillTreeView
                skills={skills}
                selectedSkillId={selectedSkillId}
                onSelectSkill={handleSelectSkill}
                onQuickBoost={handleQuickBoost}
              />
            ) : (
              <SkillListView
                skills={skills}
                selectedSkillId={selectedSkillId}
                onSelectSkill={handleSelectSkill}
                onQuickBoost={handleQuickBoost}
                onLevelUp={handleLevelUp}
                onAddSubSkill={(parent) => openCreateModal(parent.id)}
                onEdit={openEditModal}
                onDelete={handleDeleteSkill}
              />
            )}
          </div>

          {/* Desktop Persistent Inspector Panel */}
          <div className="hidden lg:block lg:h-[620px]">
            <SkillInspector
              skill={selectedSkill}
              parentSkill={parentSkill}
              childSkills={childSkills}
              relatedQuests={quests}
              onClose={() => setSelectedSkillId(null)}
              onUpdateProgress={handleUpdateProgress}
              onLevelUp={handleLevelUp}
              onToggleMastered={handleToggleMastered}
              onEdit={openEditModal}
              onAddSubSkill={(parent) => openCreateModal(parent.id)}
              onDelete={handleDeleteSkill}
              onSelectSkill={(s) => setSelectedSkillId(s.id)}
            />
          </div>

          {/* Mobile Inspector Drawer when a skill is active */}
          {selectedSkill && (
            <div className="block lg:hidden">
              <SkillInspector
                skill={selectedSkill}
                parentSkill={parentSkill}
                childSkills={childSkills}
                relatedQuests={quests}
                onClose={() => setSelectedSkillId(null)}
                onUpdateProgress={handleUpdateProgress}
                onLevelUp={handleLevelUp}
                onToggleMastered={handleToggleMastered}
                onEdit={openEditModal}
                onAddSubSkill={(parent) => openCreateModal(parent.id)}
                onDelete={handleDeleteSkill}
                onSelectSkill={(s) => setSelectedSkillId(s.id)}
              />
            </div>
          )}
        </div>
      )}

      {/* Modal for Creating & Editing Skills */}
      <SkillFormModal
        isOpen={modalConfig.isOpen}
        onClose={() => setModalConfig((prev) => ({ ...prev, isOpen: false }))}
        onSubmit={async (values) => {
          if (modalConfig.initialSkill) {
            await handleUpdateSkill(modalConfig.initialSkill.id, values);
          } else {
            await handleAddSkill(values);
          }
        }}
        initialSkill={modalConfig.initialSkill}
        parentSkillId={modalConfig.parentSkillId}
        availableSkills={skills}
      />
    </div>
  );
}

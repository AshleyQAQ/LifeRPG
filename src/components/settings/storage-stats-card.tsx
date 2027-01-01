"use client";

import { useEffect, useState } from "react";
import { Database, HardDrive, Layers, ShieldCheck } from "lucide-react";

import { Badge } from "@/components/ui/badge";

interface StorageStatsCardProps {
  isDemo?: boolean;
  totalGoals: number;
  totalSkills: number;
  totalTasks: number;
  totalXpEvents: number;
}

export function StorageStatsCard({
  isDemo = false,
  totalGoals,
  totalSkills,
  totalTasks,
  totalXpEvents,
}: StorageStatsCardProps) {
  const [quotaEstimate, setQuotaEstimate] = useState<string>("Local Storage Active");

  useEffect(() => {
    if (typeof navigator !== "undefined" && navigator.storage && navigator.storage.estimate) {
      navigator.storage
        .estimate()
        .then((estimate) => {
          if (estimate.usage !== undefined) {
            const kb = (estimate.usage / 1024).toFixed(1);
            setQuotaEstimate(`${kb} KB utilized`);
          }
        })
        .catch(() => {
          // Fallback if permission or support restricted
        });
    }
  }, []);

  return (
    <section className="rounded-2xl border bg-card p-5 shadow-xs sm:p-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Database className="size-4 text-primary" aria-hidden="true" />
            <h2 className="text-base font-semibold">Local Storage &amp; Database Health</h2>
          </div>
          <p className="text-xs text-muted-foreground">
            Zero cloud servers. All personal progress data is encrypted and saved directly in your browser.
          </p>
        </div>

        <Badge variant="outline" className="w-fit gap-1 text-xs">
          <ShieldCheck className="size-3.5 text-emerald-500" />
          <span>{isDemo ? "Demo Memory Store" : "IndexedDB v1"}</span>
        </Badge>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {/* Item 1: Goals */}
        <div className="rounded-xl border bg-background/50 p-3.5">
          <p className="text-xs text-muted-foreground">Goals &amp; Missions</p>
          <p className="mt-1 font-mono text-2xl font-bold">{totalGoals}</p>
          <p className="mt-0.5 text-[0.68rem] text-muted-foreground">Active &amp; completed milestones</p>
        </div>

        {/* Item 2: Skills */}
        <div className="rounded-xl border bg-background/50 p-3.5">
          <p className="text-xs text-muted-foreground">Skill Nodes</p>
          <p className="mt-1 font-mono text-2xl font-bold">{totalSkills}</p>
          <p className="mt-0.5 text-[0.68rem] text-muted-foreground">Pillars &amp; sub-competencies</p>
        </div>

        {/* Item 3: Quests */}
        <div className="rounded-xl border bg-background/50 p-3.5">
          <p className="text-xs text-muted-foreground">Operations / Quests</p>
          <p className="mt-1 font-mono text-2xl font-bold">{totalTasks}</p>
          <p className="mt-0.5 text-[0.68rem] text-muted-foreground">Todo, in-progress &amp; log</p>
        </div>

        {/* Item 4: XP Events */}
        <div className="rounded-xl border bg-background/50 p-3.5">
          <p className="text-xs text-muted-foreground">XP Event Logs</p>
          <p className="mt-1 font-mono text-2xl font-bold">{totalXpEvents}</p>
          <p className="mt-0.5 text-[0.68rem] text-muted-foreground">Verified audit entries</p>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t pt-3 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <HardDrive className="size-3.5" />
          <span>Browser Sandbox: {quotaEstimate}</span>
        </span>
        <span className="flex items-center gap-1.5">
          <Layers className="size-3.5" />
          <span>Format: Dexie IndexedDB + JSON</span>
        </span>
      </div>
    </section>
  );
}

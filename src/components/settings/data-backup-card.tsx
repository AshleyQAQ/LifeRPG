"use client";

import { useState } from "react";
import { Check, Copy, Download, FileJson, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { backupService } from "@/domain/backup/backup-service";
import type { LifeRpgBackup } from "@/types/journey";

interface DataBackupCardProps {
  isDemo?: boolean;
}

export function DataBackupCard({ isDemo = false }: DataBackupCardProps) {
  const [isExporting, setIsExporting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [lastExport, setLastExport] = useState<LifeRpgBackup | null>(null);

  async function handleExportDownload() {
    setIsExporting(true);
    try {
      const backup = isDemo
        ? backupService.getDemoBackup()
        : await backupService.exportDatabaseToBackup();

      setLastExport(backup);
      backupService.downloadBackupAsFile(backup);
    } finally {
      setIsExporting(false);
    }
  }

  async function handleCopyJson() {
    setIsExporting(true);
    try {
      const backup = isDemo
        ? backupService.getDemoBackup()
        : await backupService.exportDatabaseToBackup();

      setLastExport(backup);
      await navigator.clipboard.writeText(JSON.stringify(backup, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } finally {
      setIsExporting(false);
    }
  }

  return (
    <section className="rounded-2xl border bg-card p-5 shadow-xs sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Download className="size-4 text-primary" aria-hidden="true" />
            <h2 className="text-base font-semibold">Backup &amp; Export Journey</h2>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Download your entire character profile, skill tree, goals, quests, and XP history as a portable, standard JSON file.
          </p>
        </div>

        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground">
          <FileJson className="size-4.5 text-primary" />
        </span>
      </div>

      <div className="mt-4 rounded-xl border bg-background/50 p-4 text-xs text-muted-foreground">
        <ul className="space-y-1.5 list-disc list-inside">
          <li>100% human-readable JSON format, easy to inspect or version control.</li>
          <li>Includes complete relational linkages, parent-child skills, and verified XP event logs.</li>
          <li>Can be restored anytime on any device running LifeRPG without cloud dependencies.</li>
        </ul>
      </div>

      {lastExport ? (
        <div className="mt-4 flex items-center justify-between rounded-xl bg-muted/40 px-3.5 py-2 text-xs">
          <span className="flex items-center gap-1.5 font-medium text-foreground">
            <Sparkles className="size-3.5 text-primary" />
            Backup ready ({lastExport.stats?.totalSkills ?? 0} skills,{" "}
            {lastExport.stats?.totalTasks ?? 0} quests)
          </span>
          <span className="font-mono text-muted-foreground">
            {lastExport.exportedAt.slice(0, 19).replace("T", " ")}
          </span>
        </div>
      ) : null}

      <div className="mt-5 flex flex-wrap gap-2.5">
        <Button
          onClick={handleExportDownload}
          disabled={isExporting}
          className="gap-2"
        >
          <Download className="size-4" />
          <span>{isExporting ? "Exporting..." : "Download JSON Backup"}</span>
        </Button>

        <Button
          variant="outline"
          onClick={handleCopyJson}
          disabled={isExporting}
          className="gap-2"
        >
          {copied ? (
            <>
              <Check className="size-4 text-emerald-500" />
              <span>Copied JSON!</span>
            </>
          ) : (
            <>
              <Copy className="size-4" />
              <span>Copy JSON to Clipboard</span>
            </>
          )}
        </Button>
      </div>
    </section>
  );
}

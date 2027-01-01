"use client";

import { useRef, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  FileCheck2,
  RefreshCw,
  Upload,
  UserCheck,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { backupService } from "@/domain/backup/backup-service";
import type { LifeRpgBackup } from "@/types/journey";

interface DataRestoreCardProps {
  isDemo?: boolean;
  onRestoreSuccess?: () => void;
}

export function DataRestoreCard({
  isDemo = false,
  onRestoreSuccess,
}: DataRestoreCardProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isReading, setIsReading] = useState(false);
  const [parsedBackup, setParsedBackup] = useState<LifeRpgBackup | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isRestoring, setIsRestoring] = useState(false);
  const [restoreSuccess, setRestoreSuccess] = useState(false);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setRestoreSuccess(false);
    setValidationError(null);
    setParsedBackup(null);
    setIsReading(true);

    try {
      const text = await file.text();
      const result = backupService.parseAndValidateBackup(text);
      if (result.success) {
        setParsedBackup(result.backup);
      } else {
        setValidationError(result.error);
      }
    } catch {
      setValidationError("Failed to read the selected file. Please ensure it is a valid text file.");
    } finally {
      setIsReading(false);
      // Reset input value so re-selecting same file triggers change
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  async function handleConfirmRestore() {
    if (!parsedBackup) return;

    if (isDemo) {
      setConfirmModalOpen(false);
      setRestoreSuccess(true);
      return;
    }

    setIsRestoring(true);
    try {
      await backupService.restoreDatabaseFromBackup(parsedBackup);
      setConfirmModalOpen(false);
      setRestoreSuccess(true);
      onRestoreSuccess?.();
    } catch (err) {
      setValidationError(err instanceof Error ? err.message : "Failed to restore database from backup.");
    } finally {
      setIsRestoring(false);
    }
  }

  return (
    <section className="rounded-2xl border bg-card p-5 shadow-xs sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Upload className="size-4 text-primary" aria-hidden="true" />
            <h2 className="text-base font-semibold">Restore &amp; Import Backup</h2>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Import a previously exported JSON backup file to seamlessly restore your adventurer state.
          </p>
        </div>

        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground">
          <RefreshCw className="size-4.5 text-primary" />
        </span>
      </div>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        onChange={handleFileChange}
        className="hidden"
        id="backup-file-input"
      />

      {/* Upload Drag/Click Zone */}
      <div
        onClick={() => fileInputRef.current?.click()}
        className="mt-5 flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-border bg-background/50 px-6 py-8 text-center transition hover:border-primary/50 hover:bg-muted/30"
      >
        <span className="grid size-11 place-items-center rounded-xl bg-accent text-accent-foreground">
          <Upload className="size-5 text-primary" />
        </span>
        <p className="mt-3 text-sm font-semibold">
          {isReading ? "Analyzing backup file..." : "Click to select a JSON backup"}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Accepts .json backup files exported from any LifeRPG instance
        </p>
      </div>

      {/* Error Message */}
      {validationError ? (
        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 p-3.5 text-xs text-destructive">
          <AlertTriangle className="size-4 shrink-0 mt-0.5" />
          <div className="min-w-0 flex-1">
            <p className="font-semibold">Backup Validation Failed</p>
            <p className="mt-0.5 leading-relaxed opacity-90">{validationError}</p>
          </div>
        </div>
      ) : null}

      {/* Success Banner */}
      {restoreSuccess ? (
        <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-xs text-emerald-800 dark:text-emerald-200">
          <CheckCircle2 className="size-4 shrink-0 text-emerald-500" />
          <span>
            {isDemo
              ? "Demo import simulated! In normal mode, your local database is updated atomically."
              : "Backup successfully restored! Your character profile, skills, goals, and quests are updated."}
          </span>
        </div>
      ) : null}

      {/* Backup Preview Card */}
      {parsedBackup && !restoreSuccess ? (
        <div className="mt-5 rounded-xl border border-primary/30 bg-accent/30 p-4 animate-in fade-in-0">
          <div className="flex items-center justify-between border-b pb-3">
            <div className="flex items-center gap-2">
              <FileCheck2 className="size-4 text-primary" />
              <span className="text-xs font-semibold text-foreground">
                Valid Backup Verified
              </span>
            </div>
            <span className="font-mono text-[0.68rem] text-muted-foreground">
              Exported: {parsedBackup.exportedAt.slice(0, 10)}
            </span>
          </div>

          <div className="mt-3.5 grid gap-3 sm:grid-cols-2">
            <div className="flex items-center gap-2.5">
              <span className="grid size-8 place-items-center rounded-lg bg-background text-foreground">
                <UserCheck className="size-4 text-primary" />
              </span>
              <div>
                <p className="text-xs font-semibold text-foreground">
                  {parsedBackup.data.profile.nickname}
                </p>
                <p className="text-[0.68rem] text-muted-foreground">
                  Level {parsedBackup.data.profile.level} · {parsedBackup.data.profile.totalXp} XP
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="rounded-lg bg-background/60 p-1.5">
                <p className="font-mono font-bold text-foreground">
                  {parsedBackup.data.goals.length}
                </p>
                <p className="text-[0.65rem] text-muted-foreground">Goals</p>
              </div>
              <div className="rounded-lg bg-background/60 p-1.5">
                <p className="font-mono font-bold text-foreground">
                  {parsedBackup.data.skills.length}
                </p>
                <p className="text-[0.65rem] text-muted-foreground">Skills</p>
              </div>
              <div className="rounded-lg bg-background/60 p-1.5">
                <p className="font-mono font-bold text-foreground">
                  {parsedBackup.data.tasks.length}
                </p>
                <p className="text-[0.65rem] text-muted-foreground">Quests</p>
              </div>
            </div>
          </div>

          <div className="mt-4 flex justify-end gap-2 border-t pt-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setParsedBackup(null)}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={() => setConfirmModalOpen(true)}
              className="gap-1.5"
            >
              <RefreshCw className="size-3.5" />
              <span>Restore this Journey</span>
            </Button>
          </div>
        </div>
      ) : null}

      {/* Confirmation Modal Dialog */}
      {confirmModalOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4 backdrop-blur-sm animate-in fade-in-0"
        >
          <div className="w-full max-w-md rounded-2xl border bg-card p-6 shadow-xl">
            <div className="flex items-center gap-3 text-destructive">
              <span className="grid size-10 place-items-center rounded-xl bg-destructive/15">
                <AlertTriangle className="size-5" />
              </span>
              <div>
                <h3 className="text-base font-semibold text-foreground">
                  Confirm Database Overwrite
                </h3>
                <p className="text-xs text-muted-foreground">
                  Irreversible action for current local data
                </p>
              </div>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
              Applying this backup will overwrite your current local profile, goals, skills, and quests with the imported backup. Make sure to download a backup of your current journey first if you wish to preserve it.
            </p>

            <div className="mt-6 flex justify-end gap-2.5">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setConfirmModalOpen(false)}
                disabled={isRestoring}
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleConfirmRestore}
                disabled={isRestoring}
              >
                {isRestoring ? "Restoring..." : "Yes, Restore Journey"}
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}

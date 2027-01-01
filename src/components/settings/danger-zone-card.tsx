"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { backupService } from "@/domain/backup/backup-service";
import { resetJourneyState } from "@/hooks/use-journey";

interface DangerZoneCardProps {
  isDemo?: boolean;
}

export function DangerZoneCard({ isDemo = false }: DangerZoneCardProps) {
  const router = useRouter();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleConfirmReset() {
    setIsDeleting(true);
    try {
      if (!isDemo) {
        await backupService.clearAllUserData();
      }
      resetJourneyState();
      setConfirmOpen(false);
      router.push("/onboarding");
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <section className="rounded-2xl border border-destructive/30 bg-destructive/5 p-5 shadow-xs sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-destructive">
            <AlertTriangle className="size-4" aria-hidden="true" />
            <h2 className="text-base font-semibold">Danger Zone · Reset LifeRPG</h2>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            This will permanently delete all local LifeRPG data from this browser.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => setConfirmOpen(true)}
          className="border-destructive/30 text-destructive hover:bg-destructive/10 shrink-0"
        >
          <Trash2 className="size-3.5 mr-1.5" />
          Reset LifeRPG
        </Button>
      </div>

      {confirmOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4 backdrop-blur-sm animate-in fade-in-0"
        >
          <div className="w-full max-w-md rounded-2xl border bg-card p-6 shadow-xl">
            <div className="flex items-center gap-3 text-destructive">
              <span className="grid size-10 place-items-center rounded-xl bg-destructive/15">
                <Trash2 className="size-5" />
              </span>
              <div>
                <h3 className="text-base font-semibold text-foreground">
                  Reset LifeRPG?
                </h3>
                <p className="text-xs text-muted-foreground">
                  This action is irreversible
                </p>
              </div>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
              This will permanently delete all local LifeRPG data from this browser. Your character profile, skills, goals, quests, and XP history will be completely erased. You will be redirected to onboarding.
            </p>

            <div className="mt-6 flex justify-end gap-2.5">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setConfirmOpen(false)}
                disabled={isDeleting}
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleConfirmReset}
                disabled={isDeleting}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                {isDeleting ? "Resetting..." : "Yes, Reset LifeRPG"}
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}

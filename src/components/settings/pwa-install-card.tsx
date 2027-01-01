"use client";

import { CheckCircle2, Download, Laptop, Smartphone, WifiOff } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { usePwaInstall } from "@/components/pwa/pwa-register";

export function PwaInstallCard() {
  const { canInstall, isStandalone, install } = usePwaInstall();

  return (
    <section className="rounded-2xl border bg-card p-6 shadow-xs sm:p-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <Laptop className="size-5 text-primary" aria-hidden="true" />
            <h2 className="text-base font-semibold tracking-tight">
              Desktop & Mobile App Installation (PWA)
            </h2>
            {isStandalone ? (
              <Badge variant="outline" className="border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="mr-1 size-3" />
                Installed App
              </Badge>
            ) : null}
          </div>
          <p className="max-w-2xl text-xs text-muted-foreground">
            Install LifeRPG as an independent application on Windows, macOS, Linux, iOS, or Android. Runs in its own distraction-free window without browser address bars, with full offline capability.
          </p>
        </div>

        <div>
          {isStandalone ? (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2 text-xs font-medium text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="size-4 shrink-0" />
              <span>Running in Standalone Window</span>
            </div>
          ) : (
            <Button
              type="button"
              onClick={install}
              className="gap-2 shadow-xs"
              variant={canInstall ? "default" : "outline"}
            >
              <Download className="size-4" aria-hidden="true" />
              <span>Install LifeRPG App</span>
            </Button>
          )}
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 border-t pt-4 text-xs sm:grid-cols-3">
        <div className="flex items-start gap-2.5 rounded-xl border bg-muted/30 p-3">
          <Laptop className="size-4 shrink-0 text-primary mt-0.5" aria-hidden="true" />
          <div>
            <p className="font-semibold text-foreground">Desktop Window</p>
            <p className="mt-0.5 text-[0.7rem] text-muted-foreground">
              Launches from Desktop or Start Menu like a native desktop app.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-2.5 rounded-xl border bg-muted/30 p-3">
          <WifiOff className="size-4 shrink-0 text-primary mt-0.5" aria-hidden="true" />
          <div>
            <p className="font-semibold text-foreground">100% Offline First</p>
            <p className="mt-0.5 text-[0.7rem] text-muted-foreground">
              Pre-cached service worker & IndexedDB work everywhere without WiFi.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-2.5 rounded-xl border bg-muted/30 p-3">
          <Smartphone className="size-4 shrink-0 text-primary mt-0.5" aria-hidden="true" />
          <div>
            <p className="font-semibold text-foreground">Mobile Home Screen</p>
            <p className="mt-0.5 text-[0.7rem] text-muted-foreground">
              Add to Home Screen on iOS Safari or Android Chrome with custom icon.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}


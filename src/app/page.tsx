import Link from "next/link";
import { ArrowRight, Compass, ListChecks, TrendingUp, Waypoints } from "lucide-react";

import { Brand } from "@/components/brand";
import { DashboardPreview } from "@/components/landing/dashboard-preview";
import { AppInitializer } from "@/components/layout/app-initializer";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Button } from "@/components/ui/button";

const values = [
  {
    icon: Waypoints,
    title: "Build Your Skill Tree",
    body: "See the abilities behind your ambitions and grow them one branch at a time.",
  },
  {
    icon: ListChecks,
    title: "Turn Goals into Quests",
    body: "Trade vague plans for small, finishable actions that move the story forward.",
  },
  {
    icon: TrendingUp,
    title: "Level Up in Real Life",
    body: "Make progress visible with levels, XP, streaks, and honest weekly reflection.",
  },
];

export default function Home() {
  return (
    <AppInitializer mode="home">
      <div className="min-h-screen overflow-hidden">
      <header className="mx-auto flex h-20 w-full max-w-7xl items-center justify-between px-5 sm:px-8">
        <Brand />
        <div className="flex items-center gap-1 sm:gap-3">
          <span className="hidden text-xs font-medium text-muted-foreground sm:inline">
            Local-first. No account.
          </span>
          <ThemeToggle />
        </div>
      </header>

      <main>
        <section className="relative mx-auto grid w-full max-w-7xl items-center gap-14 px-5 pb-24 pt-14 sm:px-8 sm:pt-20 lg:grid-cols-[0.92fr_1.08fr] lg:gap-20 lg:pb-32 lg:pt-24">
          <div className="pointer-events-none absolute -left-40 top-0 -z-10 size-[28rem] rounded-full bg-primary/[0.055] blur-3xl" />

          <div>
            <div className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-sm">
              <Compass className="size-3.5 text-primary" aria-hidden="true" />
              Your next chapter starts here
            </div>
            <h1 className="mt-7 max-w-3xl text-balance text-5xl font-semibold leading-[0.98] tracking-[-0.055em] sm:text-6xl lg:text-7xl">
              Turn your real life into an RPG.
            </h1>
            <p className="mt-6 max-w-xl text-pretty text-lg leading-8 text-muted-foreground sm:text-xl">
              Turn your goals into skills, quests, XP and measurable progress.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Button size="lg" asChild>
                <Link href="/onboarding">
                  Start Your Journey
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/demo">View Demo</Link>
              </Button>
            </div>

            <div className="mt-9 flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium text-muted-foreground">
              <span>Open source</span>
              <span>Private by default</span>
              <span>AI optional</span>
            </div>
          </div>

          <DashboardPreview />
        </section>

        <section className="border-y bg-card/45">
          <div className="mx-auto grid w-full max-w-7xl gap-px px-5 py-6 sm:px-8 lg:grid-cols-3 lg:py-8">
            {values.map(({ icon: Icon, title, body }, index) => (
              <article
                key={title}
                className="group border-b py-8 last:border-b-0 lg:border-b-0 lg:border-r lg:px-9 lg:first:pl-0 lg:last:border-r-0 lg:last:pr-0"
              >
                <div className="grid size-10 place-items-center rounded-xl border bg-background text-primary transition-colors group-hover:bg-accent">
                  <Icon className="size-5" aria-hidden="true" />
                </div>
                <p className="mt-5 font-mono text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  0{index + 1}
                </p>
                <h2 className="mt-2 text-xl font-semibold tracking-tight">{title}</h2>
                <p className="mt-3 max-w-sm text-sm leading-6 text-muted-foreground">
                  {body}
                </p>
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer className="mx-auto flex w-full max-w-7xl flex-col gap-3 px-5 py-8 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <span>LifeRPG · Built for progress that stays yours.</span>
        <span>Open source · Local first</span>
      </footer>
    </div>
    </AppInitializer>
  );
}

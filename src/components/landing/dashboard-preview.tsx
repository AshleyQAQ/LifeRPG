import { Check, Swords } from "lucide-react";

import { demoJourney } from "@/lib/demo-journey";

export function DashboardPreview() {
  const { profile, mainGoal, skills, tasks } = demoJourney;

  return (
    <div className="relative mx-auto w-full min-w-0 max-w-[calc(100vw-2.5rem)] sm:max-w-2xl lg:mx-0" aria-label="LifeRPG dashboard preview">
      <div className="absolute -inset-3 -z-10 rounded-[1.75rem] border bg-card/50" />
      <div className="overflow-hidden rounded-2xl border bg-card shadow-[0_24px_70px_-36px_rgba(20,55,39,0.42)]">
        <div className="flex items-center justify-between border-b px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="grid size-9 place-items-center rounded-full bg-accent font-semibold text-accent-foreground">A</div>
            <div>
              <p className="text-sm font-semibold">{profile.nickname}</p>
              <p className="text-xs text-muted-foreground">Data Science path</p>
            </div>
          </div>
          <div className="rounded-full border bg-background px-3 py-1.5 text-xs font-semibold">Level {profile.level}</div>
        </div>

        <div className="grid gap-5 p-5 sm:p-6 md:grid-cols-[1.08fr_0.92fr]">
          <div className="space-y-5">
            <section className="rounded-xl bg-foreground p-5 text-background dark:bg-primary dark:text-primary-foreground">
              <div className="flex items-center gap-2 text-[0.68rem] font-semibold uppercase tracking-[0.16em] opacity-65">
                <Swords className="size-3.5" aria-hidden="true" />
                Main Quest
              </div>
              <h2 className="mt-3 text-lg font-semibold leading-snug">{mainGoal.title}</h2>
              <div className="mt-5 flex items-center gap-3">
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-background/20">
                  <div className="h-full rounded-full bg-background dark:bg-primary-foreground" style={{ width: `${mainGoal.progress}%` }} />
                </div>
                <span className="text-xs font-semibold">{mainGoal.progress}%</span>
              </div>
            </section>

            <section>
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-semibold">Skills</h3>
                <span className="text-[0.68rem] uppercase tracking-wider text-muted-foreground">Skill tree</span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {skills.map((skill) => (
                  <div key={skill.id} className="rounded-lg border bg-background/60 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-medium">{skill.name}</span>
                      <span className="shrink-0 font-mono text-[0.65rem] text-primary">Lv.{skill.level}</span>
                    </div>
                    <div className="mt-2 h-1 overflow-hidden rounded-full bg-muted">
                      <div className="h-full rounded-full bg-primary" style={{ width: `${skill.progress}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <section className="rounded-xl border bg-background/55 p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Today&apos;s Quests</h3>
              <span className="rounded-full bg-accent px-2 py-1 font-mono text-[0.62rem] font-semibold text-accent-foreground">+120 XP</span>
            </div>
            <div className="mt-4 space-y-2.5">
              {tasks.map((task, index) => (
                <div key={task.id} className="flex items-start gap-3 rounded-lg border bg-card p-3">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border text-muted-foreground">
                    {index === 0 ? <Check className="size-3" aria-hidden="true" /> : null}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium">{task.title}</p>
                    <p className="mt-1 font-mono text-[0.62rem] text-primary">+{task.xpReward} XP</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 border-t pt-4">
              <div className="flex items-center justify-between text-[0.68rem] text-muted-foreground">
                <span>XP to Level 13</span>
                <span className="font-mono">1240 / 1500</span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                <div className="h-full w-[82%] rounded-full bg-primary" />
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BriefcaseBusiness,
  Code2,
  Dumbbell,
  FolderKanban,
  GraduationCap,
  Languages,
  Loader2,
  Sparkles,
  Target,
} from "lucide-react";

import { AvatarCreator } from "@/components/avatar/avatar-creator";
import { ModularAvatar } from "@/components/avatar/avatar-renderer";
import { defaultAvatarConfig } from "@/components/avatar/avatar-types";
import { Brand } from "@/components/brand";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Button } from "@/components/ui/button";
import { createJourneyFromOnboarding } from "@/domain/onboarding/create-journey";
import {
  getJourneyTemplate,
  journeyTemplates,
} from "@/lib/templates/journey-templates";
import { cn } from "@/lib/utils";
import type {
  CurrentRole,
  GoalTemplateId,
  OnboardingDraft,
  SkillLevel,
  WeeklyTime,
} from "@/types/journey";

const initialDraft: OnboardingDraft = {
  goalTemplateId: null,
  customGoal: "",
  nickname: "",
  currentRole: null,
  field: "",
  weeklyTime: null,
  skillLevels: {},
  avatar: defaultAvatarConfig,
};

const goalIcons = {
  "data-science-internship": BriefcaseBusiness,
  programming: Code2,
  "graduate-school": GraduationCap,
  english: Languages,
  fitness: Dumbbell,
  "personal-project": FolderKanban,
  custom: Sparkles,
} as const;

const roleOptions: Array<{ value: CurrentRole; label: string }> = [
  { value: "undergraduate", label: "Undergraduate" },
  { value: "graduate-student", label: "Graduate Student" },
  { value: "working-professional", label: "Working Professional" },
  { value: "other", label: "Other" },
];

const timeOptions: Array<{ value: WeeklyTime; label: string }> = [
  { value: "under-5", label: "Less than 5h" },
  { value: "5-10", label: "5–10h" },
  { value: "10-15", label: "10–15h" },
  { value: "15-20", label: "15–20h" },
  { value: "20-plus", label: "20h+" },
];

const skillOptions: Array<{ value: SkillLevel; label: string }> = [
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
];

const stepCopy = [
  { eyebrow: "Choose Your Main Quest", title: "What do you want to achieve?", body: "Pick the goal that deserves your focus first. You can add more later." },
  { eyebrow: "Tell Us About You", title: "Shape a path that fits your life.", body: "A little context helps LifeRPG start you at the right pace." },
  { eyebrow: "Create Your Character", title: "Bring your RPG hero to life.", body: "Customize your Q-version adventurer appearance, hairstyle, and outfit." },
  { eyebrow: "Your Current Skills", title: "Where are you starting from?", body: "Choose the level that feels honest today—this is a baseline, not a grade." },
  { eyebrow: "Review Your Journey", title: "Your first chapter is ready.", body: "Check the essentials before creating your local LifeRPG profile." },
] as const;

function ChoiceButton({
  selected,
  onClick,
  children,
  className,
  ariaLabel,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
  ariaLabel?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={ariaLabel}
      onClick={onClick}
      className={cn(
        "rounded-xl border bg-card text-left transition-colors hover:border-primary/45 hover:bg-accent/45",
        selected && "border-primary bg-accent text-accent-foreground ring-1 ring-primary/25",
        className,
      )}
    >
      {children}
    </button>
  );
}

export function OnboardingFlow() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [draft, setDraft] = useState<OnboardingDraft>(initialDraft);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const template = useMemo(
    () => getJourneyTemplate(draft.goalTemplateId),
    [draft.goalTemplateId],
  );

  const canContinue = useMemo(() => {
    if (step === 1) {
      return Boolean(
        draft.goalTemplateId &&
          (draft.goalTemplateId !== "custom" || draft.customGoal.trim()),
      );
    }
    if (step === 2) {
      return Boolean(
        draft.nickname.trim() &&
          draft.currentRole &&
          draft.field.trim() &&
          draft.weeklyTime,
      );
    }
    if (step === 3) {
      return true;
    }
    if (step === 4) {
      return template.recommendedSkills.every(
        (skill) => draft.skillLevels[skill.name],
      );
    }
    return true;
  }, [draft, step, template.recommendedSkills]);

  function selectGoal(goalTemplateId: GoalTemplateId) {
    setDraft((current) => ({
      ...current,
      goalTemplateId,
      skillLevels: {},
    }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canContinue || isSubmitting) return;

    if (step < 5) {
      setStep((current) => current + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    setIsSubmitting(true);
    setSaveError(null);
    try {
      await createJourneyFromOnboarding(draft);
      router.replace("/dashboard");
    } catch {
      setSaveError("We could not save your journey. Your choices are still here. Check your browser storage permissions and try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  const goalTitle =
    draft.goalTemplateId === "custom" ? draft.customGoal : template.title;
  const weeklyTimeLabel =
    timeOptions.find((option) => option.value === draft.weeklyTime)?.label ?? "";

  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex h-20 w-full max-w-6xl items-center justify-between px-5 sm:px-8">
        <Brand />
        <ThemeToggle />
      </header>

      <main className="mx-auto w-full max-w-4xl px-5 pb-12 pt-5 sm:px-8 sm:pt-10">
        <div className="flex items-end justify-between gap-5">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              Step {step} of 5
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              About {step === 5 ? "one" : 6 - step} minute{step === 5 ? "" : "s"} left
            </p>
          </div>
          <span className="text-xs text-muted-foreground">Guest journey</span>
        </div>
        <div
          className="mt-4 h-1.5 overflow-hidden rounded-full bg-muted"
          role="progressbar"
          aria-label="Onboarding progress"
          aria-valuemin={1}
          aria-valuemax={5}
          aria-valuenow={step}
        >
          <div
            className="h-full rounded-full bg-primary transition-[width] duration-300"
            style={{ width: `${step * 20}%` }}
          />
        </div>

        <form onSubmit={handleSubmit} className="mt-10">
          {saveError ? <p role="alert" className="mb-5 rounded-xl border border-danger/30 bg-danger/10 p-4 text-sm text-danger">{saveError}</p> : null}
          <div className="min-h-[34rem]">
            <div aria-live="polite">
              <p className="text-sm font-medium text-primary">{stepCopy[step - 1].eyebrow}</p>
              <h1 className="mt-2 text-balance text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">
                {stepCopy[step - 1].title}
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
                {stepCopy[step - 1].body}
              </p>
            </div>

            <div className="mt-8">
              {step === 1 ? (
                <StepOne draft={draft} setDraft={setDraft} selectGoal={selectGoal} />
              ) : null}
              {step === 2 ? <StepTwo draft={draft} setDraft={setDraft} /> : null}
              {step === 3 ? <StepThree draft={draft} setDraft={setDraft} /> : null}
              {step === 4 ? <StepFour draft={draft} setDraft={setDraft} /> : null}
              {step === 5 ? (
                <StepFive
                  draft={draft}
                  goalTitle={goalTitle}
                  weeklyTimeLabel={weeklyTimeLabel}
                />
              ) : null}
            </div>
          </div>

          <div className="mt-8 flex items-center justify-between gap-3 border-t pt-6">
            {step > 1 ? (
              <Button type="button" variant="ghost" onClick={() => setStep((current) => current - 1)}>
                <ArrowLeft aria-hidden="true" />
                Back
              </Button>
            ) : (
              <span />
            )}
            <Button type="submit" size="lg" disabled={!canContinue || isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  Starting Journey...
                </>
              ) : (
                <>
                  {step === 5 ? "Start My Journey" : "Continue"}
                  <ArrowRight aria-hidden="true" />
                </>
              )}
            </Button>
          </div>
        </form>
      </main>
    </div>
  );
}

function StepOne({
  draft,
  setDraft,
  selectGoal,
}: {
  draft: OnboardingDraft;
  setDraft: React.Dispatch<React.SetStateAction<OnboardingDraft>>;
  selectGoal: (goal: GoalTemplateId) => void;
}) {
  const goals = [
    ...journeyTemplates.map((template) => ({ id: template.id, label: template.optionLabel })),
    { id: "custom" as const, label: "Custom Goal" },
  ];

  return (
    <fieldset>
      <legend className="sr-only">Choose one main goal</legend>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {goals.map(({ id, label }) => {
          const Icon = goalIcons[id];
          return (
            <ChoiceButton
              key={id}
              selected={draft.goalTemplateId === id}
              onClick={() => selectGoal(id)}
              className="flex min-h-28 flex-col justify-between p-4"
            >
              <Icon className="size-5 text-primary" aria-hidden="true" />
              <span className="mt-5 text-sm font-semibold">{label}</span>
            </ChoiceButton>
          );
        })}
      </div>

      {draft.goalTemplateId === "custom" ? (
        <label className="mt-5 block">
          <span className="text-sm font-medium">Name your Main Quest</span>
          <input
            autoFocus
            value={draft.customGoal}
            onChange={(event) => setDraft((current) => ({ ...current, customGoal: event.target.value }))}
            placeholder="e.g. Launch my first podcast"
            className="mt-2 h-12 w-full rounded-xl border bg-card px-4 text-sm outline-none transition-shadow placeholder:text-muted-foreground focus:ring-2 focus:ring-ring/30"
          />
        </label>
      ) : null}
    </fieldset>
  );
}

function StepTwo({
  draft,
  setDraft,
}: {
  draft: OnboardingDraft;
  setDraft: React.Dispatch<React.SetStateAction<OnboardingDraft>>;
}) {
  return (
    <div className="grid gap-7">
      <div className="grid gap-4 sm:grid-cols-2">
        <label>
          <span className="text-sm font-medium">Nickname</span>
          <input
            autoFocus
            value={draft.nickname}
            onChange={(event) => setDraft((current) => ({ ...current, nickname: event.target.value }))}
            placeholder="How should we greet you?"
            className="mt-2 h-12 w-full rounded-xl border bg-card px-4 text-sm outline-none transition-shadow placeholder:text-muted-foreground focus:ring-2 focus:ring-ring/30"
          />
        </label>
        <label>
          <span className="text-sm font-medium">Field / Major</span>
          <input
            value={draft.field}
            onChange={(event) => setDraft((current) => ({ ...current, field: event.target.value }))}
            placeholder="e.g. Computer Science"
            className="mt-2 h-12 w-full rounded-xl border bg-card px-4 text-sm outline-none transition-shadow placeholder:text-muted-foreground focus:ring-2 focus:ring-ring/30"
          />
        </label>
      </div>

      <fieldset>
        <legend className="text-sm font-medium">Current Role</legend>
        <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {roleOptions.map((option) => (
            <ChoiceButton
              key={option.value}
              selected={draft.currentRole === option.value}
              onClick={() => setDraft((current) => ({ ...current, currentRole: option.value }))}
              className="p-3.5 text-center text-sm font-medium"
            >
              {option.label}
            </ChoiceButton>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-sm font-medium">Weekly Available Time</legend>
        <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
          {timeOptions.map((option) => (
            <ChoiceButton
              key={option.value}
              selected={draft.weeklyTime === option.value}
              onClick={() => setDraft((current) => ({ ...current, weeklyTime: option.value }))}
              className="p-3 text-center text-xs font-medium sm:text-sm"
            >
              {option.label}
            </ChoiceButton>
          ))}
        </div>
      </fieldset>
    </div>
  );
}

function StepThree({
  draft,
  setDraft,
}: {
  draft: OnboardingDraft;
  setDraft: React.Dispatch<React.SetStateAction<OnboardingDraft>>;
}) {
  return (
    <div className="space-y-4">
      <AvatarCreator
        value={draft.avatar || defaultAvatarConfig}
        onChange={(avatar) =>
          setDraft((current) => ({
            ...current,
            avatar,
          }))
        }
      />
    </div>
  );
}

function StepFour({
  draft,
  setDraft,
}: {
  draft: OnboardingDraft;
  setDraft: React.Dispatch<React.SetStateAction<OnboardingDraft>>;
}) {
  const template = getJourneyTemplate(draft.goalTemplateId);

  return (
    <div className="grid gap-3">
      {template.recommendedSkills.map((skill) => (
        <fieldset key={skill.name} className="rounded-xl border bg-card p-4 sm:flex sm:items-center sm:justify-between sm:gap-6">
          <legend className="sr-only">Choose your {skill.name} level</legend>
          <div className="min-w-0">
            <p className="font-semibold">{skill.name}</p>
            <p className="mt-1 text-xs text-muted-foreground">{skill.description}</p>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-1 rounded-lg bg-muted p-1 sm:mt-0 sm:w-80">
            {skillOptions.map((option) => {
              const selected = draft.skillLevels[skill.name] === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={selected}
                  aria-label={`${skill.name}: ${option.label}`}
                  onClick={() =>
                    setDraft((current) => ({
                      ...current,
                      skillLevels: { ...current.skillLevels, [skill.name]: option.value },
                    }))
                  }
                  className={cn(
                    "rounded-md px-2 py-2 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground",
                    selected && "bg-card text-foreground shadow-sm",
                  )}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </fieldset>
      ))}
    </div>
  );
}

function StepFive({
  draft,
  goalTitle,
  weeklyTimeLabel,
}: {
  draft: OnboardingDraft;
  goalTitle: string;
  weeklyTimeLabel: string;
}) {
  const template = getJourneyTemplate(draft.goalTemplateId);
  const avatar = draft.avatar || defaultAvatarConfig;

  return (
    <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
      <section className="rounded-2xl border bg-card p-5">
        <h2 className="text-sm font-semibold">Adventurer Card</h2>
        <div className="mt-4 flex items-center gap-4 rounded-xl border bg-background/50 p-4">
          <div className="rounded-xl border bg-card p-1.5 shadow-xs">
            <ModularAvatar config={avatar} size={76} />
          </div>
          <div className="min-w-0">
            <p className="truncate text-base font-bold text-foreground">
              {draft.nickname}
            </p>
            <p className="text-xs text-muted-foreground capitalize">
              {draft.currentRole?.replace("-", " ")} · {draft.field}
            </p>
            <span className="mt-2 inline-flex items-center gap-1 rounded-md bg-accent px-2 py-0.5 font-mono text-[0.68rem] font-bold text-accent-foreground">
              Level 1 Apprentice
            </span>
          </div>
        </div>

        <dl className="mt-5 space-y-3.5 border-t pt-4">
          <ReviewItem label="Main Quest" value={goalTitle} />
          <ReviewItem label="Weekly Time" value={weeklyTimeLabel} />
        </dl>
      </section>

      <section className="overflow-hidden rounded-2xl border bg-card p-5">
        <div className="flex items-center gap-2">
          <Target className="size-4 text-primary" aria-hidden="true" />
          <h2 className="text-sm font-semibold">Skill Tree Preview</h2>
        </div>
        <div className="mt-6 flex flex-col items-center">
          <div className="rounded-lg border border-primary/40 bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground">
            {template.rootSkill}
          </div>
          <div className="h-5 w-px bg-border" />
          <div className="relative grid w-full grid-cols-2 gap-2 sm:grid-cols-4">
            <div className="absolute left-[12.5%] right-[12.5%] top-0 h-px bg-border" />
            {template.recommendedSkills.map((skill) => (
              <div key={skill.name} className="relative pt-4 text-center">
                <div className="absolute left-1/2 top-0 h-4 w-px bg-border" />
                <div className="rounded-lg border bg-background p-3">
                  <p className="text-xs font-medium">{skill.name}</p>
                  <p className="mt-1 text-[0.65rem] capitalize text-muted-foreground">
                    {draft.skillLevels[skill.name]}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

function ReviewItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-sm font-medium">{value}</dd>
    </div>
  );
}

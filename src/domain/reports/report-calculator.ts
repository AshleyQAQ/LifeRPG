import { calculateLevelFromXp } from "@/data/repositories/profile-repository";
import type { Goal, Profile, Quest, Skill, XpEvent } from "@/types/journey";

export type ReportPeriod = "this_week" | "last_7_days" | "all_time";

export interface ReportInput {
  profile?: Profile | null;
  goals: Goal[];
  skills: Skill[];
  tasks: Quest[];
  xpEvents: XpEvent[];
  period?: ReportPeriod;
  referenceDate?: Date;
}

export interface DayActivity {
  dayName: string;
  dateString: string;
  xp: number;
  completedQuests: number;
  focusMinutes: number;
}

export interface SkillCategoryStat {
  category: string;
  count: number;
  masteredCount: number;
  averageProgress: number;
  totalLevels: number;
}

export interface AchievementItem {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  type: "quest" | "level_up" | "mastery";
  xp?: number;
}

export interface ReportSummary {
  period: ReportPeriod;
  heroTitle: string;
  heroSubtitle: string;
  totalXpPeriod: number;
  totalXpOverall: number;
  currentLevel: number;
  nextLevelXpRequired: number;
  levelProgressPct: number;
  completedQuestsPeriod: number;
  completedQuestsTotal: number;
  activeQuestsCount: number;
  totalFocusMinutesPeriod: number;
  totalFocusHoursFormatted: string;
  completionRatePeriod: number;
  activeDaysCount: number;
  consistencyScore: number;
  dailyActivities: DayActivity[];
  skillCategoryStats: SkillCategoryStat[];
  topSkills: Skill[];
  recentAchievements: AchievementItem[];
}

function getDayName(date: Date): string {
  const names = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return names[date.getDay()];
}

function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function computeReportSummary({
  profile,
  skills = [],
  tasks = [],
  xpEvents = [],
  period = "this_week",
  referenceDate = new Date(),
}: ReportInput): ReportSummary {
  const now = new Date(referenceDate);
  const nowTime = now.getTime();

  // Determine period boundaries
  let startDate: Date;
  if (period === "this_week") {
    // Current Monday to Sunday
    const day = now.getDay();
    const diff = (day === 0 ? -6 : 1) - day; // Adjust to Monday
    startDate = new Date(now);
    startDate.setDate(now.getDate() + diff);
    startDate.setHours(0, 0, 0, 0);
  } else if (period === "last_7_days") {
    startDate = new Date(now);
    startDate.setDate(now.getDate() - 6);
    startDate.setHours(0, 0, 0, 0);
  } else {
    // all_time (arbitrary past)
    startDate = new Date(0);
  }

  const startTime = startDate.getTime();

  // Filter XP events and tasks for the period
  const periodXpEvents = xpEvents.filter((e) => {
    const t = new Date(e.createdAt).getTime();
    return t >= startTime && t <= nowTime;
  });

  const periodCompletedTasks = tasks.filter((task) => {
    if (task.status !== "completed") return false;
    const completedAt = task.completedAt || task.updatedAt || task.createdAt;
    if (!completedAt) return false;
    const t = new Date(completedAt).getTime();
    return t >= startTime && t <= nowTime;
  });

  // Calculate XP values
  const totalXpOverall = profile?.totalXp ?? xpEvents.reduce((acc, e) => acc + (e.amount || 0), 0);
  const totalXpPeriod = periodXpEvents.reduce((acc, e) => acc + (e.amount || 0), 0);

  const currentLevel = profile?.level ?? calculateLevelFromXp(totalXpOverall);
  const levelProgressPct = totalXpOverall % 100;
  const nextLevelXpRequired = 100 - levelProgressPct;

  // Focus time & Quests counts
  const completedQuestsTotal = tasks.filter((t) => t.status === "completed").length;
  const completedQuestsPeriod = periodCompletedTasks.length;
  const activeQuestsCount = tasks.filter((t) => t.status === "in_progress" || t.status === "todo").length;

  const totalFocusMinutesPeriod = periodCompletedTasks.reduce(
    (acc, t) => acc + (t.estimatedMinutes || 25),
    0,
  );
  const hours = Math.floor(totalFocusMinutesPeriod / 60);
  const mins = totalFocusMinutesPeriod % 60;
  const totalFocusHoursFormatted = hours > 0 ? (mins > 0 ? `${hours}h ${mins}m` : `${hours}h`) : `${mins}m`;

  const totalTasksInScope = periodCompletedTasks.length + activeQuestsCount;
  const completionRatePeriod =
    totalTasksInScope > 0 ? Math.round((periodCompletedTasks.length / totalTasksInScope) * 100) : 0;

  // Build 7-day daily activity distribution
  const dayActivityMap = new Map<string, { xp: number; quests: number; minutes: number }>();
  const last7Days: Date[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    d.setHours(0, 0, 0, 0);
    last7Days.push(d);
    dayActivityMap.set(formatDateKey(d), { xp: 0, quests: 0, minutes: 0 });
  }

  // Populate from XP events
  periodXpEvents.forEach((e) => {
    const key = formatDateKey(new Date(e.createdAt));
    const entry = dayActivityMap.get(key);
    if (entry) {
      entry.xp += e.amount || 0;
    }
  });

  // Populate from completed tasks
  periodCompletedTasks.forEach((t) => {
    const dateStr = t.completedAt || t.updatedAt || t.createdAt;
    if (dateStr) {
      const key = formatDateKey(new Date(dateStr));
      const entry = dayActivityMap.get(key);
      if (entry) {
        entry.quests += 1;
        entry.minutes += t.estimatedMinutes || 25;
      }
    }
  });

  const dailyActivities: DayActivity[] = last7Days.map((d) => {
    const key = formatDateKey(d);
    const entry = dayActivityMap.get(key) || { xp: 0, quests: 0, minutes: 0 };
    return {
      dayName: getDayName(d),
      dateString: key,
      xp: entry.xp,
      completedQuests: entry.quests,
      focusMinutes: entry.minutes,
    };
  });

  // Active days count & Consistency score
  const activeDaysCount = dailyActivities.filter((d) => d.xp > 0 || d.completedQuests > 0).length;
  const consistencyScore = Math.min(100, Math.round((activeDaysCount / 7) * 100));

  // Category statistics from skills
  const categoryMap = new Map<string, { count: number; mastered: number; totalProgress: number; totalLevels: number }>();
  skills.forEach((s) => {
    const cat = s.category || "General";
    const existing = categoryMap.get(cat) || { count: 0, mastered: 0, totalProgress: 0, totalLevels: 0 };
    existing.count += 1;
    if (s.status === "mastered" || s.progress >= 100) {
      existing.mastered += 1;
    }
    existing.totalProgress += s.progress || 0;
    existing.totalLevels += s.level || 1;
    categoryMap.set(cat, existing);
  });

  const skillCategoryStats: SkillCategoryStat[] = Array.from(categoryMap.entries()).map(([cat, val]) => ({
    category: cat,
    count: val.count,
    masteredCount: val.mastered,
    averageProgress: val.count > 0 ? Math.round(val.totalProgress / val.count) : 0,
    totalLevels: val.totalLevels,
  }));

  // Sort skills by level and progress
  const topSkills = [...skills]
    .sort((a, b) => b.level - a.level || b.progress - a.progress)
    .slice(0, 5);

  // Hero title based on level and activity
  let heroTitle = "Novice Adventurer";
  let heroSubtitle = "Your journey is taking flight. Complete quests to forge your legacy.";

  if (currentLevel >= 15 || totalXpOverall >= 1500) {
    heroTitle = "Mythic Archmage";
    heroSubtitle = "Exceptional mastery achieved across multiple disciplines and disciplines.";
  } else if (currentLevel >= 10 || totalXpOverall >= 1000) {
    heroTitle = "Master Vanguard";
    heroSubtitle = "High productivity and deep focus momentum pushing your boundaries.";
  } else if (currentLevel >= 5 || totalXpOverall >= 400) {
    heroTitle = "Skilled Sentinel";
    heroSubtitle = "Consistent execution and measurable skill compound gains in action.";
  } else if (totalXpPeriod >= 50) {
    heroTitle = "Relentless Striker";
    heroSubtitle = "Strong momentum built this period. Keep your focus sharp!";
  }

  // Recent achievements
  const recentAchievements: AchievementItem[] = [];

  // Add completed quests as achievements
  periodCompletedTasks.slice(0, 5).forEach((t) => {
    recentAchievements.push({
      id: `ach-quest-${t.id}`,
      title: `Quest Victory: ${t.title}`,
      description: `Harvested +${t.xpReward} XP in ${t.estimatedMinutes}m of deep work`,
      timestamp: t.completedAt || t.updatedAt || new Date().toISOString(),
      type: "quest",
      xp: t.xpReward,
    });
  });

  // Add mastered skills
  skills
    .filter((s) => s.status === "mastered" || s.progress >= 100)
    .slice(0, 3)
    .forEach((s) => {
      recentAchievements.push({
        id: `ach-skill-${s.id}`,
        title: `Skill Mastery: ${s.name}`,
        description: `Attained Level ${s.level} and 100% mastery threshold`,
        timestamp: s.updatedAt || s.createdAt || new Date().toISOString(),
        type: "mastery",
      });
    });

  if (currentLevel > 1) {
    recentAchievements.push({
      id: `ach-level-${currentLevel}`,
      title: `Level ${currentLevel} Unlocked`,
      description: `Surpassed ${totalXpOverall} lifetime XP milestone`,
      timestamp: profile?.updatedAt || profile?.createdAt || new Date().toISOString(),
      type: "level_up",
    });
  }

  return {
    period,
    heroTitle,
    heroSubtitle,
    totalXpPeriod,
    totalXpOverall,
    currentLevel,
    nextLevelXpRequired,
    levelProgressPct,
    completedQuestsPeriod,
    completedQuestsTotal,
    activeQuestsCount,
    totalFocusMinutesPeriod,
    totalFocusHoursFormatted,
    completionRatePeriod,
    activeDaysCount,
    consistencyScore,
    dailyActivities,
    skillCategoryStats,
    topSkills,
    recentAchievements,
  };
}

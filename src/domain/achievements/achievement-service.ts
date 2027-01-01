import type { JourneyData } from "@/types/journey";

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  rewardType: "accessory";
  rewardId: string;
  rewardName: string;
  checkUnlocked: (context: {
    level: number;
    totalXp: number;
    completedQuestsCount: number;
    maxGoalProgress: number;
    totalGoalsCount: number;
  }) => boolean;
}

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: "first_milestone",
    title: "极客起步 (First Milestone)",
    description: "Reach Adventurer Level 2 to prove your daily discipline.",
    icon: "🎓",
    rewardType: "accessory",
    rewardId: "gold-glasses",
    rewardName: "极客学霸金边眼镜",
    checkUnlocked: ({ level }) => level >= 2,
  },
  {
    id: "quest_veteran",
    title: "全栈先锋 (Quest Veteran)",
    description: "Complete at least 3 quests to forge solid productivity habits.",
    icon: "⚔️",
    rewardType: "accessory",
    rewardId: "dev-cape",
    rewardName: "全栈披风",
    checkUnlocked: ({ completedQuestsCount }) => completedQuestsCount >= 3,
  },
  {
    id: "xp_fire",
    title: "热血烈焰 (Flame of Focus)",
    description: "Amass 150+ total XP across your quests and level progress.",
    icon: "🔥",
    rewardType: "accessory",
    rewardId: "flame-staff",
    rewardName: "火焰法杖光环",
    checkUnlocked: ({ totalXp }) => totalXp >= 150,
  },
  {
    id: "goal_champion",
    title: "使命必达 (Goal Crusher)",
    description: "Reach at least 50% progress on any main or parallel goal.",
    icon: "👑",
    rewardType: "accessory",
    rewardId: "champion-crown",
    rewardName: "主线冠军王冠",
    checkUnlocked: ({ maxGoalProgress }) => maxGoalProgress >= 50,
  },
];

export function getUnlockedAchievementIds(journey?: Partial<JourneyData> | null): string[] {
  if (!journey) return [];

  const completedQuestsCount = (journey.tasks || []).filter((t) => t.status === "completed").length;
  const maxGoalProgress = journey.mainGoal ? journey.mainGoal.progress : 0;

  const context = {
    level: journey.profile?.level ?? 1,
    totalXp: journey.profile?.totalXp ?? 0,
    completedQuestsCount,
    maxGoalProgress,
    totalGoalsCount: 1,
  };

  return ACHIEVEMENTS.filter((a) => a.checkUnlocked(context)).map((a) => a.id);
}

export function getUnlockedRewardIds(journey?: Partial<JourneyData> | null): string[] {
  if (!journey) return [];

  const completedQuestsCount = (journey.tasks || []).filter((t) => t.status === "completed").length;
  const maxGoalProgress = journey.mainGoal ? journey.mainGoal.progress : 0;

  const context = {
    level: journey.profile?.level ?? 1,
    totalXp: journey.profile?.totalXp ?? 0,
    completedQuestsCount,
    maxGoalProgress,
    totalGoalsCount: 1,
  };

  return ACHIEVEMENTS.filter((a) => a.checkUnlocked(context)).map((a) => a.rewardId);
}

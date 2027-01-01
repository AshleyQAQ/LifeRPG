import type { JourneyData } from "@/types/journey";

export const demoJourney: JourneyData = {
  version: 1,
  profile: {
    id: "demo-profile",
    nickname: "Alex",
    currentRole: "undergraduate",
    field: "Data Science",
    weeklyTime: "10-15",
    level: 12,
    totalXp: 1240,
    avatar: {
      skinTone: "warm",
      hairStyle: "short-messy",
      hairColor: "#1e232a",
      eyes: "sparkle",
      outfit: "tech-jacket",
      outfitColor: "#2563eb",
      accessory: "headphones",
      background: "sky",
    },
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  mainGoal: {
    id: "demo-goal",
    title: "Get a Data Science Internship",
    description: "Build practical data skills and become internship-ready.",
    progress: 68,
    status: "active",
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  skills: [
    { id: "demo-python", name: "Python", description: "Write clear data analysis code.", level: 8, progress: 65, status: "learning", category: "Core" },
    { id: "demo-pandas", name: "Pandas & DataFrames", description: "Filter, group, and reshape tabular datasets.", level: 5, progress: 50, status: "learning", parentSkillId: "demo-python", category: "Data" },
    { id: "demo-statistics", name: "Statistics", description: "Reason confidently from data.", level: 10, progress: 72, status: "mastered", category: "Math" },
    { id: "demo-ml", name: "Machine Learning", description: "Build and evaluate predictive models.", level: 6, progress: 38, status: "learning", category: "AI" },
    { id: "demo-deep-learning", name: "Deep Learning", description: "Understand neural networks and backpropagation.", level: 3, progress: 20, status: "learning", parentSkillId: "demo-ml", category: "AI" },
    { id: "demo-sql", name: "SQL", description: "Query and combine real datasets.", level: 4, progress: 25, status: "learning", category: "Data" },
  ],
  tasks: [
    { id: "demo-quest-sql", title: "Learn SQL JOIN", description: "Practice joining two related tables.", estimatedMinutes: 30, xpReward: 20, status: "todo" },
    { id: "demo-quest-xgboost", title: "Finish XGBoost lesson", description: "Complete chapter two and record key ideas.", estimatedMinutes: 45, xpReward: 40, status: "todo" },
    { id: "demo-quest-portfolio", title: "Build portfolio project", description: "Clean and explore the housing dataset.", estimatedMinutes: 60, xpReward: 60, status: "todo" },
  ],
  createdAt: "2026-01-01T00:00:00.000Z",
};

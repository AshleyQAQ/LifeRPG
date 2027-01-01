import type {
  AiProviderConfig,
  CoachDebriefRequest,
  CoachDebriefResult,
  GoalDecompositionRequest,
  GoalDecompositionResult,
  QuestSuggestionRequest,
  QuestSuggestionResult,
} from "@/types/ai";
import type { AiProvider, ConnectionTestResult } from "@/domain/ai/ai-provider";

export class MockAiProvider implements AiProvider {
  async testConnection(config: AiProviderConfig): Promise<ConnectionTestResult> {
    void config;
    return {
      success: true,
      message: "Offline Simulator connected. 0ms latency, zero cloud transfer.",
      latencyMs: 1,
    };
  }

  async decomposeGoal(
    req: GoalDecompositionRequest,
    config: AiProviderConfig,
  ): Promise<GoalDecompositionResult> {
    void config;
    const title = req.goalTitle.toLowerCase();

    if (title.includes("code") || title.includes("program") || title.includes("software") || title.includes("developer")) {
      return {
        suggestedCategory: "Software Engineering",
        rationale: "Software engineering builds from algorithmic fundamentals into architecture and shipping projects.",
        recommendedSkills: [
          { name: "Programming Fundamentals", description: "Variables, algorithms, and modular design.", category: "Core", level: 1 },
          { name: "Data Structures & Algos", description: "Efficient problem solving and time complexities.", category: "Core", level: 1 },
          { name: "Version Control & Git", description: "Branching, PRs, and collaborative code hygiene.", category: "Tooling", level: 2 },
          { name: "Fullstack Architecture", description: "APIs, database modeling, and frontend integration.", category: "Applied", level: 1 },
        ],
        starterQuests: [
          { title: "Solve first two algorithmic challenges", description: "Implement solutions without external lookup.", estimatedMinutes: 30, xpReward: 30, skillName: "Programming Fundamentals" },
          { title: "Initialize Git repository for side project", description: "Configure README, license, and initial commit.", estimatedMinutes: 20, xpReward: 20, skillName: "Version Control & Git" },
          { title: "Diagram system architecture for MVP", description: "Sketch entity relationships and API endpoints.", estimatedMinutes: 45, xpReward: 40, skillName: "Fullstack Architecture" },
        ],
      };
    }

    if (title.includes("ai") || title.includes("data") || title.includes("ml") || title.includes("machine learning")) {
      return {
        suggestedCategory: "Data Science & AI",
        rationale: "Modern AI mastery requires strong mathematical foundations combined with hands-on feature engineering and model evaluation.",
        recommendedSkills: [
          { name: "Python for Data Science", description: "Idiomatic Python, vectorization, and data manipulation.", category: "Core", level: 2 },
          { name: "Mathematical Foundations", description: "Linear algebra, multivariable calculus, and probability.", category: "Math", level: 1 },
          { name: "Applied Machine Learning", description: "Regression, tree models, evaluation metrics.", category: "AI", level: 1 },
          { name: "Deep Learning & Neural Nets", description: "Backpropagation, transformers, and representation learning.", category: "AI", level: 1 },
        ],
        starterQuests: [
          { title: "Perform exploratory data analysis on raw CSV", description: "Clean missing values and plot distributions.", estimatedMinutes: 35, xpReward: 35, skillName: "Python for Data Science" },
          { title: "Review matrix multiplication and gradient descent", description: "Derive formulas on paper.", estimatedMinutes: 30, xpReward: 30, skillName: "Mathematical Foundations" },
          { title: "Train baseline model and record F1-score", description: "Benchmark against simple majority baseline.", estimatedMinutes: 45, xpReward: 45, skillName: "Applied Machine Learning" },
        ],
      };
    }

    if (title.includes("fit") || title.includes("health") || title.includes("gym") || title.includes("run") || title.includes("weight")) {
      return {
        suggestedCategory: "Health & Vitality",
        rationale: "Physical progression compounds from progressive overload, metabolic conditioning, and recovery discipline.",
        recommendedSkills: [
          { name: "Strength & Resistance", description: "Compound barbell movements and progressive tension.", category: "Strength", level: 1 },
          { name: "Cardiovascular Endurance", description: "Zone 2 aerobic base building and VO2 max sprints.", category: "Conditioning", level: 1 },
          { name: "Nutrition & Fueling", description: "Macronutrient balance and protein pacing.", category: "Recovery", level: 2 },
          { name: "Sleep & Regeneration", description: "Circadian consistency and restorative sleep protocols.", category: "Recovery", level: 2 },
        ],
        starterQuests: [
          { title: "Complete baseline strength assessment", description: "Record starting weights for main movements.", estimatedMinutes: 40, xpReward: 40, skillName: "Strength & Resistance" },
          { title: "Execute 30-minute Zone 2 run or cycle", description: "Maintain nasal breathing heart rate.", estimatedMinutes: 30, xpReward: 30, skillName: "Cardiovascular Endurance" },
          { title: "Meal prep protein sources for the next 3 days", description: "Weigh and portion balanced meals.", estimatedMinutes: 45, xpReward: 45, skillName: "Nutrition & Fueling" },
        ],
      };
    }

    // Default general heuristic
    const cleanTitle = req.goalTitle.trim();
    return {
      suggestedCategory: "Personal Mastery",
      rationale: `Structured approach to conquering "${cleanTitle}" by developing core competencies and executing high-yield quests.`,
      recommendedSkills: [
        { name: `${cleanTitle} Foundations`, description: `Fundamental principles and baseline mechanics of ${cleanTitle}.`, category: "Core", level: 1 },
        { name: "Focused Execution", description: "Deliberate practice without distraction.", category: "Execution", level: 2 },
        { name: "Analytical Review", description: "Tracking errors, iterating feedback, and calibrating technique.", category: "Refinement", level: 1 },
        { name: "Project Synthesis", description: "Combining sub-skills into tangible real-world outputs.", category: "Capstone", level: 1 },
      ],
      starterQuests: [
        { title: `Conduct preliminary research on ${cleanTitle}`, description: "Identify 3 benchmark resources or mentors.", estimatedMinutes: 25, xpReward: 25, skillName: `${cleanTitle} Foundations` },
        { title: "Execute first 45-minute deep focus block", description: "Zero interruptions or notifications.", estimatedMinutes: 45, xpReward: 45, skillName: "Focused Execution" },
        { title: "Document initial milestone checklist", description: "Establish measurable success criteria.", estimatedMinutes: 30, xpReward: 30, skillName: "Analytical Review" },
      ],
    };
  }

  async suggestDailyQuests(
    req: QuestSuggestionRequest,
    config: AiProviderConfig,
  ): Promise<QuestSuggestionResult> {
    void config;
    const skills = req.skills;
    const lowestSkill =
      skills.length > 0
        ? [...skills].sort((a, b) => a.progress - b.progress || a.level - b.level)[0]
        : null;

    const mainGoal = req.activeGoals.find((g) => g.isMain) || req.activeGoals[0];
    const skillName = lowestSkill ? lowestSkill.name : "Core Competency";

    const quests = [
      {
        title: `Targeted Mastery: Boost ${skillName}`,
        description: `Complete 30 minutes of deliberate practice to reinforce your lowest-tier competency.`,
        estimatedMinutes: 30,
        xpReward: 35,
        suggestedSkillName: skillName,
        suggestedGoalTitle: mainGoal?.title,
      },
      {
        title: `Sprint Quest: Ship micro-milestone`,
        description: `Focus on delivering a concrete, reviewable output tied to your current main mission.`,
        estimatedMinutes: 45,
        xpReward: 50,
        suggestedSkillName: skillName,
        suggestedGoalTitle: mainGoal?.title,
      },
      {
        title: `Quick Drill: Active recall & review`,
        description: `Perform a rapid 15-minute knowledge check without notes to solidify mental models.`,
        estimatedMinutes: 15,
        xpReward: 20,
        suggestedSkillName: skillName,
        suggestedGoalTitle: mainGoal?.title,
      },
    ];

    const coachTip = lowestSkill
      ? `Adventurer, your "${lowestSkill.name}" ability is currently at ${lowestSkill.progress}% progress. Investing in your lagging skill will unlock compound velocity!`
      : "Maintain a steady daily cadence. Even a 20-minute quest today keeps your character's leveling momentum unbroken.";

    return { quests, coachTip };
  }

  async generateCoachDebrief(
    req: CoachDebriefRequest,
    config: AiProviderConfig,
  ): Promise<CoachDebriefResult> {
    void config;
    const title =
      req.totalXp >= 100
        ? "Formidable Growth & Unbroken Momentum!"
        : "Foundations Laid: Ready for the Next Leap!";

    const message = `Across ${req.period}, you harvested +${req.totalXp} XP and fulfilled ${req.completedQuests} quests across ${req.focusHours} of focused execution. Your character's build is solidifying.`;

    const actionableAdvice = [
      "Protect your peak morning hours for the highest-XP quest on your board.",
      "Consider leveling up your lowest-progress skill to maintain a balanced character attribute sheet.",
      "Log your completed quests promptly to keep your daily consistency streak burning bright.",
    ];

    return {
      title,
      message,
      actionableAdvice,
    };
  }
}

export const mockAiProvider = new MockAiProvider();

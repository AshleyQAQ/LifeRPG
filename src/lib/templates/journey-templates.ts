import type { GoalTemplateId } from "@/types/journey";

export interface JourneyTemplate {
  id: Exclude<GoalTemplateId, "custom">;
  optionLabel: string;
  title: string;
  description: string;
  rootSkill: string;
  recommendedSkills: Array<{
    name: string;
    description: string;
  }>;
  starterTasks: Array<{
    title: string;
    description: string;
    estimatedMinutes: number;
    xpReward: number;
  }>;
}

export const journeyTemplates: JourneyTemplate[] = [
  {
    id: "data-science-internship",
    optionLabel: "Get an Internship",
    title: "Get a Data Science Internship",
    description: "Build practical data skills and become internship-ready.",
    rootSkill: "Data Scientist",
    recommendedSkills: [
      { name: "Python", description: "Write clear data analysis code." },
      { name: "Statistics", description: "Reason confidently from data." },
      { name: "SQL", description: "Query and combine real datasets." },
      { name: "Machine Learning", description: "Build and evaluate predictive models." },
    ],
    starterTasks: [
      { title: "Map your internship targets", description: "Save five roles that match your interests.", estimatedMinutes: 25, xpReward: 20 },
      { title: "Practice SQL JOIN", description: "Complete one focused JOIN exercise.", estimatedMinutes: 30, xpReward: 30 },
      { title: "Set up a portfolio project", description: "Choose a dataset and write the project question.", estimatedMinutes: 45, xpReward: 40 },
    ],
  },
  {
    id: "programming",
    optionLabel: "Learn Programming",
    title: "Learn Programming",
    description: "Build a durable coding foundation through small projects.",
    rootSkill: "Software Builder",
    recommendedSkills: [
      { name: "Programming Fundamentals", description: "Understand variables, control flow, and functions." },
      { name: "Problem Solving", description: "Break problems into testable steps." },
      { name: "Git", description: "Track and share your work safely." },
      { name: "Project Building", description: "Turn ideas into working software." },
    ],
    starterTasks: [
      { title: "Choose your first language", description: "Pick one language and write down why it fits your goal.", estimatedMinutes: 20, xpReward: 20 },
      { title: "Complete a fundamentals lesson", description: "Learn one concept and reproduce it without copying.", estimatedMinutes: 40, xpReward: 35 },
      { title: "Create a tiny project", description: "Define a project that can be finished this week.", estimatedMinutes: 30, xpReward: 30 },
    ],
  },
  {
    id: "graduate-school",
    optionLabel: "Prepare for Graduate School",
    title: "Prepare for Graduate School",
    description: "Build a focused application plan with strong academic evidence.",
    rootSkill: "Graduate Candidate",
    recommendedSkills: [
      { name: "Academic Research", description: "Find and evaluate relevant research." },
      { name: "Academic Writing", description: "Communicate ideas with clarity and evidence." },
      { name: "Exam Preparation", description: "Practice consistently for required exams." },
      { name: "Applications", description: "Build a clear and credible application package." },
    ],
    starterTasks: [
      { title: "Shortlist five programs", description: "Capture requirements and deadlines for each program.", estimatedMinutes: 45, xpReward: 40 },
      { title: "Review one sample statement", description: "Note what makes the narrative convincing.", estimatedMinutes: 30, xpReward: 25 },
      { title: "Draft your preparation timeline", description: "Place the major application milestones on a calendar.", estimatedMinutes: 35, xpReward: 30 },
    ],
  },
  {
    id: "english",
    optionLabel: "Improve English",
    title: "Improve English",
    description: "Grow practical confidence across listening, speaking, reading, and writing.",
    rootSkill: "English Communicator",
    recommendedSkills: [
      { name: "Listening", description: "Follow natural spoken English." },
      { name: "Speaking", description: "Express ideas fluently and clearly." },
      { name: "Reading", description: "Understand useful and challenging texts." },
      { name: "Writing", description: "Write clear, natural sentences." },
    ],
    starterTasks: [
      { title: "Record a one-minute introduction", description: "Speak naturally, then note one improvement.", estimatedMinutes: 15, xpReward: 15 },
      { title: "Read one short article", description: "Summarize the article in three sentences.", estimatedMinutes: 25, xpReward: 20 },
      { title: "Learn ten useful phrases", description: "Use each phrase in your own sentence.", estimatedMinutes: 25, xpReward: 20 },
    ],
  },
  {
    id: "fitness",
    optionLabel: "Get Fit",
    title: "Build a Sustainable Fitness Routine",
    description: "Improve strength, mobility, and consistency without burnout.",
    rootSkill: "Everyday Athlete",
    recommendedSkills: [
      { name: "Strength", description: "Build full-body strength safely." },
      { name: "Cardio", description: "Improve everyday endurance." },
      { name: "Mobility", description: "Move comfortably through a useful range." },
      { name: "Recovery", description: "Support progress with sleep and rest." },
    ],
    starterTasks: [
      { title: "Choose three workout windows", description: "Reserve realistic time slots for this week.", estimatedMinutes: 10, xpReward: 10 },
      { title: "Complete a baseline walk", description: "Walk at a comfortable pace and note the duration.", estimatedMinutes: 30, xpReward: 25 },
      { title: "Try a full-body mobility flow", description: "Complete a gentle ten-minute routine.", estimatedMinutes: 15, xpReward: 15 },
    ],
  },
  {
    id: "personal-project",
    optionLabel: "Build a Personal Project",
    title: "Build a Personal Project",
    description: "Move an idea from rough concept to a finished first release.",
    rootSkill: "Project Creator",
    recommendedSkills: [
      { name: "Scope", description: "Define a small, valuable first version." },
      { name: "Design", description: "Shape an experience around real needs." },
      { name: "Execution", description: "Build consistently and solve blockers." },
      { name: "Sharing", description: "Explain and publish what you made." },
    ],
    starterTasks: [
      { title: "Write the one-sentence idea", description: "Describe who it helps and what it changes.", estimatedMinutes: 15, xpReward: 15 },
      { title: "Define the smallest release", description: "List only the essentials for version one.", estimatedMinutes: 30, xpReward: 25 },
      { title: "Create the project workspace", description: "Set up the files, notes, or repository you need.", estimatedMinutes: 30, xpReward: 25 },
    ],
  },
];

export const customJourneyTemplate = {
  title: "Custom Main Quest",
  description: "Build a clear path toward a goal that matters to you.",
  rootSkill: "Quest Mastery",
  recommendedSkills: [
    { name: "Core Skill 1", description: "The first capability your goal depends on." },
    { name: "Core Skill 2", description: "A supporting capability to develop." },
    { name: "Core Skill 3", description: "A practical capability for consistent progress." },
  ],
  starterTasks: [
    { title: "Define what success looks like", description: "Write one measurable outcome for your goal.", estimatedMinutes: 20, xpReward: 20 },
    { title: "Choose your first milestone", description: "Identify the smallest meaningful checkpoint.", estimatedMinutes: 20, xpReward: 20 },
    { title: "Schedule your first work session", description: "Reserve time for one concrete action.", estimatedMinutes: 10, xpReward: 10 },
  ],
};

export function getJourneyTemplate(goalId: GoalTemplateId | null) {
  if (!goalId || goalId === "custom") {
    return customJourneyTemplate;
  }

  return journeyTemplates.find((template) => template.id === goalId) ?? journeyTemplates[0];
}

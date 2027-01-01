import type { Metadata } from "next";

import { SkillTreeManager } from "@/components/skills/skill-tree-manager";

export const metadata: Metadata = {
  title: "Demo Skill Tree — LifeRPG",
  description: "Explore the interactive simulated skill tree in demo mode.",
};

export default function DemoSkillsPage() {
  return <SkillTreeManager isDemo />;
}

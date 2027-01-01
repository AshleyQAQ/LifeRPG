import type { Metadata } from "next";

import { SkillTreeManager } from "@/components/skills/skill-tree-manager";

export const metadata: Metadata = {
  title: "Skill Tree — LifeRPG",
  description: "Map your abilities, branch competencies, and track real-world masteries.",
};

export default function SkillsPage() {
  return <SkillTreeManager />;
}

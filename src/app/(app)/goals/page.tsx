import type { Metadata } from "next";

import { GoalsManager } from "@/components/goals/goals-manager";

export const metadata: Metadata = {
  title: "Goals — LifeRPG",
  description: "Track your Main Quest and side missions as measurable milestones.",
};

export default function GoalsPage() {
  return <GoalsManager />;
}


import type { Metadata } from "next";

import { GoalsManager } from "@/components/goals/goals-manager";

export const metadata: Metadata = {
  title: "Demo Goals — LifeRPG",
};

export default function DemoGoalsPage() {
  return <GoalsManager isDemo />;
}


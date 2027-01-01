import type { Metadata } from "next";

import { QuestsManager } from "@/components/quests/quests-manager";

export const metadata: Metadata = {
  title: "Demo Quests — LifeRPG",
  description: "Experience the interactive quest log and XP leveling progression in demo mode.",
};

export default function DemoQuestsPage() {
  return <QuestsManager isDemo />;
}

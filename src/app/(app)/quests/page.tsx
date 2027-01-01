import type { Metadata } from "next";

import { QuestsManager } from "@/components/quests/quests-manager";

export const metadata: Metadata = {
  title: "Quests & Missions — LifeRPG",
  description: "Execute daily quests to harvest XP, level up, and advance skills.",
};

export default function QuestsPage() {
  return <QuestsManager />;
}

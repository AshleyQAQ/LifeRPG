import type { Metadata } from "next";

import { ReportsView } from "@/components/reports/reports-view";

export const metadata: Metadata = {
  title: "Reports & Analytics — LifeRPG",
  description: "Review your weekly growth debrief, XP velocity, and skill masteries.",
};

export default function ReportsPage() {
  return <ReportsView />;
}

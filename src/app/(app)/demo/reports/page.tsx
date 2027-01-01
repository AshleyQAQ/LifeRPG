import type { Metadata } from "next";

import { ReportsView } from "@/components/reports/reports-view";

export const metadata: Metadata = {
  title: "Demo Reports — LifeRPG",
  description: "Explore simulated weekly growth analytics and XP trends in demo mode.",
};

export default function DemoReportsPage() {
  return <ReportsView isDemo />;
}

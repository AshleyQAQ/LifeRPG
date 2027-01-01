import type { Metadata } from "next";

import { DashboardOverview } from "@/components/dashboard/dashboard-overview";
import { demoJourney } from "@/lib/demo-journey";

export const metadata: Metadata = {
  title: "Demo Dashboard",
};

export default function DemoPage() {
  return <DashboardOverview journey={demoJourney} isDemo />;
}

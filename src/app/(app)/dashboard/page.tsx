import type { Metadata } from "next";

import { PersonalDashboard } from "@/components/dashboard/personal-dashboard";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default function DashboardPage() {
  return <PersonalDashboard />;
}

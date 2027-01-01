import type { Metadata } from "next";

import { SettingsView } from "@/components/settings/settings-view";

export const metadata: Metadata = {
  title: "Demo Settings & Data — LifeRPG",
  description: "Explore simulated local storage diagnostics and backup exports in demo mode.",
};

export default function DemoSettingsPage() {
  return <SettingsView isDemo />;
}

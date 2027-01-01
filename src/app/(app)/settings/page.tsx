import type { Metadata } from "next";

import { SettingsView } from "@/components/settings/settings-view";

export const metadata: Metadata = {
  title: "Settings & Data Management — LifeRPG",
  description: "Export backups, restore previous adventures, and manage local storage.",
};

export default function SettingsPage() {
  return <SettingsView />;
}

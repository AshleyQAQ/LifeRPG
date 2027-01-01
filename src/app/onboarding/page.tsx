import type { Metadata } from "next";

import { AppInitializer } from "@/components/layout/app-initializer";
import { OnboardingFlow } from "@/components/onboarding/onboarding-flow";

export const metadata: Metadata = {
  title: "Start your journey",
  description: "Create your first LifeRPG main quest and skill path.",
};

export default function OnboardingPage() {
  return (
    <AppInitializer mode="onboarding">
      <OnboardingFlow />
    </AppInitializer>
  );
}

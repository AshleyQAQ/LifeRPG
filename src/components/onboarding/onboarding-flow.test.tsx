import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { OnboardingFlow } from "@/components/onboarding/onboarding-flow";
import { indexedDbJourneyRepository } from "@/data/repositories/indexed-db-journey-repository";

const navigation = vi.hoisted(() => ({ replace: vi.fn() }));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: navigation.replace }),
}));

describe("OnboardingFlow", () => {
  beforeEach(async () => {
    window.localStorage.clear();
    await indexedDbJourneyRepository.clear();
    navigation.replace.mockReset();
  });

  it("navigates forward and backward between onboarding steps", async () => {
    const user = userEvent.setup();
    render(<OnboardingFlow />);

    expect(screen.getByText("Step 1 of 5")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Get an Internship" }));
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(screen.getByText("Step 2 of 5")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Back" }));
    expect(screen.getByText("Step 1 of 5")).toBeInTheDocument();
  });

  it("keeps exactly one Main Goal selected", async () => {
    const user = userEvent.setup();
    render(<OnboardingFlow />);

    const internship = screen.getByRole("button", { name: "Get an Internship" });
    const programming = screen.getByRole("button", { name: "Learn Programming" });

    await user.click(internship);
    expect(internship).toHaveAttribute("aria-pressed", "true");
    await user.click(programming);
    expect(programming).toHaveAttribute("aria-pressed", "true");
    expect(internship).toHaveAttribute("aria-pressed", "false");
  });

  it("saves the profile and redirects to Dashboard after completion", async () => {
    const user = userEvent.setup();
    render(<OnboardingFlow />);

    // Step 1: Goal
    await user.click(screen.getByRole("button", { name: "Get an Internship" }));
    await user.click(screen.getByRole("button", { name: "Continue" }));

    // Step 2: About You
    await user.type(screen.getByLabelText("Nickname"), "Mina");
    await user.type(screen.getByLabelText("Field / Major"), "Information Systems");
    await user.click(screen.getByRole("button", { name: "Undergraduate" }));
    await user.click(screen.getByRole("button", { name: "5–10h" }));
    await user.click(screen.getByRole("button", { name: "Continue" }));

    // Step 3: Create Character
    expect(screen.getByText("Step 3 of 5")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Randomize/i })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Continue" }));

    // Step 4: Skills
    expect(screen.getByText("Step 4 of 5")).toBeInTheDocument();
    for (const skill of ["Python", "Statistics", "SQL", "Machine Learning"]) {
      await user.click(screen.getByRole("button", { name: `${skill}: Beginner` }));
    }
    await user.click(screen.getByRole("button", { name: "Continue" }));

    // Step 5: Summary
    expect(screen.getByText("Step 5 of 5")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Adventurer Card" })).toBeInTheDocument();
    expect(screen.getByText("Mina")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Start My Journey" }));

    const saved = await indexedDbJourneyRepository.load();
    expect(saved?.profile.nickname).toBe("Mina");
    expect(saved?.profile.avatar).toBeDefined();
    expect(navigation.replace).toHaveBeenCalledWith("/dashboard");
  });
});

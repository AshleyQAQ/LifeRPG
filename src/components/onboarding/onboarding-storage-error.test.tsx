import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { OnboardingFlow } from "@/components/onboarding/onboarding-flow";
import { JOURNEY_STORAGE_KEY } from "@/data/local-storage-journey-repository";
import { indexedDbJourneyRepository } from "@/data/repositories/indexed-db-journey-repository";
import { makeJourneyFixture } from "@/test/fixtures";

const navigation = vi.hoisted(() => ({ replace: vi.fn() }));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: navigation.replace }),
}));

describe("Onboarding storage failure", () => {
  afterEach(() => {
    cleanup();
    window.localStorage.clear();
    vi.restoreAllMocks();
    navigation.replace.mockReset();
  });

  it("keeps review choices on a failed IndexedDB save and allows retry without localStorage double writes", async () => {
    const user = userEvent.setup();
    const legacySnapshot = JSON.stringify(makeJourneyFixture());
    window.localStorage.setItem(JOURNEY_STORAGE_KEY, legacySnapshot);
    const localWrites = vi.spyOn(Storage.prototype, "setItem");
    const save = vi.spyOn(indexedDbJourneyRepository, "save")
      .mockRejectedValueOnce(new Error("IndexedDB storage unavailable"))
      .mockResolvedValueOnce(undefined);

    render(<OnboardingFlow />);

    await user.click(screen.getByRole("button", { name: "Get an Internship" }));
    await user.click(screen.getByRole("button", { name: "Continue" }));
    await user.type(screen.getByLabelText("Nickname"), "Mina");
    await user.type(screen.getByLabelText("Field / Major"), "Information Systems");
    await user.click(screen.getByRole("button", { name: "Undergraduate" }));
    await user.click(screen.getByRole("button", { name: "5–10h" }));
    await user.click(screen.getByRole("button", { name: "Continue" }));
    await user.click(screen.getByRole("button", { name: "Continue" }));
    for (const skill of ["Python", "Statistics", "SQL", "Machine Learning"]) {
      await user.click(screen.getByRole("button", { name: `${skill}: Beginner` }));
    }
    await user.click(screen.getByRole("button", { name: "Continue" }));
    await user.click(screen.getByRole("button", { name: "Start My Journey" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(/Your choices are still here.*try again/i);
    expect(screen.getByText("Step 5 of 5")).toBeInTheDocument();
    expect(screen.getByText("Mina")).toBeInTheDocument();
    expect(save).toHaveBeenCalledTimes(1);
    expect(navigation.replace).not.toHaveBeenCalled();
    expect(localWrites).not.toHaveBeenCalled();
    expect(window.localStorage.getItem(JOURNEY_STORAGE_KEY)).toBe(legacySnapshot);

    await user.click(screen.getByRole("button", { name: "Start My Journey" }));

    await waitFor(() => expect(navigation.replace).toHaveBeenCalledWith("/dashboard"));
    expect(save).toHaveBeenCalledTimes(2);
    expect(save.mock.calls[1][0].profile.nickname).toBe("Mina");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(localWrites).not.toHaveBeenCalled();
    expect(window.localStorage.getItem(JOURNEY_STORAGE_KEY)).toBe(legacySnapshot);
  });
});

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ModularAvatar } from "./avatar-renderer";
import { defaultAvatarConfig, getRandomAvatarConfig } from "./avatar-types";
import { PlayerCard } from "./player-card";
import type { Profile } from "@/types/journey";

describe("Avatar & Character Visualization", () => {
  it("renders ModularAvatar with SVG elements properly", () => {
    const { container } = render(
      <ModularAvatar config={defaultAvatarConfig} size={120} />,
    );

    const svg = container.querySelector("svg");
    expect(svg).toBeInTheDocument();
    expect(svg).toHaveAttribute("viewBox", "0 0 200 240");
    expect(screen.getByRole("img", { name: "Player Character Avatar" })).toBeInTheDocument();
  });

  it("renders distinct hair styles and accessories without errors", () => {
    const accessories = ["none", "glasses", "headphones", "cap", "badge"] as const;
    const hairStyles = ["short", "parted", "messy", "ponytail", "bob", "curls", "shaggy", "wild"] as const;

    for (const accessory of accessories) {
      for (const hairStyle of hairStyles) {
        const { container, unmount } = render(
          <ModularAvatar
            config={{
              ...defaultAvatarConfig,
              hairStyle,
              accessory,
            }}
            size={80}
          />,
        );
        expect(container.querySelector("svg")).toBeInTheDocument();
        unmount();
      }
    }
  });

  it("renders rare achievement accessories (gold-glasses, dev-cape, flame-staff, champion-crown)", () => {
    const rareAccessories = ["gold-glasses", "dev-cape", "flame-staff", "champion-crown"] as const;

    for (const accessory of rareAccessories) {
      const { container, unmount } = render(
        <ModularAvatar
          config={{
            ...defaultAvatarConfig,
            accessory,
          }}
          size={120}
        />,
      );
      expect(container.querySelector(`#acc-${accessory}`)).toBeInTheDocument();
      unmount();
    }
  });

  it("generates a valid randomized avatar config via getRandomAvatarConfig", () => {
    const randomConfig = getRandomAvatarConfig();
    expect(randomConfig.skinTone).toBeDefined();
    expect(randomConfig.hairStyle).toBeDefined();
    expect(randomConfig.hairColor).toBeDefined();
    expect(randomConfig.eyes).toBeDefined();
    expect(randomConfig.outfit).toBeDefined();
    expect(randomConfig.outfitColor).toBeDefined();
  });

  it("renders PlayerCard with correct RPG tiers based on level", () => {
    const baseProfile: Profile = {
      id: "p1",
      nickname: "Alex",
      currentRole: "undergraduate",
      field: "Data Science",
      weeklyTime: "10-15",
      level: 1,
      totalXp: 40,
      createdAt: new Date().toISOString(),
    };

    // Novice (Level 1)
    const { rerender } = render(<PlayerCard profile={baseProfile} />);
    expect(screen.getByText("Novice Apprentice")).toBeInTheDocument();
    expect(screen.getByText("Hi, Alex")).toBeInTheDocument();

    // Bronze (Level 5)
    rerender(<PlayerCard profile={{ ...baseProfile, level: 5, totalXp: 450 }} />);
    expect(screen.getByText("Bronze Adventurer")).toBeInTheDocument();

    // Silver (Level 10)
    rerender(<PlayerCard profile={{ ...baseProfile, level: 12, totalXp: 1150 }} />);
    expect(screen.getByText("Silver Champion")).toBeInTheDocument();

    // Gold Legend (Level 20)
    rerender(<PlayerCard profile={{ ...baseProfile, level: 25, totalXp: 2450 }} />);
    expect(screen.getByText("Gold Legend")).toBeInTheDocument();
  });
});

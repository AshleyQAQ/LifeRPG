import { act, render, renderHook, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PwaInstallCard } from "@/components/settings/pwa-install-card";
import { triggerPwaInstall, usePwaInstall } from "./pwa-register";

describe("PWA Features & Install Card", () => {
  it("initializes usePwaInstall with default values and updates on event", () => {
    const { result } = renderHook(() => usePwaInstall());

    expect(result.current.canInstall).toBe(false);
    expect(result.current.isStandalone).toBe(false);

    act(() => {
      window.dispatchEvent(
        new CustomEvent("liferpg:install-available", { detail: { available: true } }),
      );
    });

    expect(result.current.canInstall).toBe(true);

    act(() => {
      window.dispatchEvent(
        new CustomEvent("liferpg:install-available", { detail: { available: false } }),
      );
    });

    expect(result.current.canInstall).toBe(false);
  });

  it("dispatches prompt-install event when triggerPwaInstall is invoked", () => {
    let triggered = false;
    const listener = () => {
      triggered = true;
    };

    window.addEventListener("liferpg:prompt-install", listener);
    triggerPwaInstall();
    expect(triggered).toBe(true);
    window.removeEventListener("liferpg:prompt-install", listener);
  });

  it("renders PwaInstallCard with desktop install features", () => {
    render(<PwaInstallCard />);

    expect(
      screen.getByRole("heading", { name: /Desktop & Mobile App Installation/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Install LifeRPG App/i })).toBeInTheDocument();
    expect(screen.getByText("100% Offline First")).toBeInTheDocument();
  });
});


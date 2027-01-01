"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

// Global helper to trigger install prompt
export function triggerPwaInstall() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("liferpg:prompt-install"));
  }
}

function checkIsStandalone(): boolean {
  if (typeof window === "undefined") return false;
  return (
    (typeof window.matchMedia === "function" &&
      window.matchMedia("(display-mode: standalone)").matches) ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

function subscribeToDisplayMode(callback: () => void): () => void {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => {};
  }
  const media = window.matchMedia("(display-mode: standalone)");
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

export function usePwaInstall() {
  const [canInstall, setCanInstall] = useState(false);
  const isStandalone = useSyncExternalStore(
    subscribeToDisplayMode,
    checkIsStandalone,
    () => false,
  );

  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleAvailable = (e: Event) => {
      const custom = e as CustomEvent<{ available: boolean }>;
      setCanInstall(Boolean(custom.detail?.available));
    };

    window.addEventListener("liferpg:install-available", handleAvailable);
    return () => {
      window.removeEventListener("liferpg:install-available", handleAvailable);
    };
  }, []);

  return {
    canInstall,
    isStandalone,
    install: triggerPwaInstall,
  };
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

export function PwaRegister() {
  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
      return;
    }

    // Register service worker on load
    window.addEventListener("load", () => {
      navigator.serviceWorker
        .register("/sw.js")
        .then((reg) => {
          reg.onupdatefound = () => {
            const installing = reg.installing;
            if (installing) {
              installing.onstatechange = () => {
                if (installing.state === "installed" && navigator.serviceWorker.controller) {
                  console.info("[PWA] New version of LifeRPG available.");
                }
              };
            }
          };
        })
        .catch((err) => {
          console.warn("[PWA] ServiceWorker registration error:", err);
        });
    });

    let deferredPrompt: BeforeInstallPromptEvent | null = null;

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      deferredPrompt = e as BeforeInstallPromptEvent;
      window.dispatchEvent(
        new CustomEvent("liferpg:install-available", { detail: { available: true } }),
      );
    };

    const handlePromptInstall = async () => {
      if (!deferredPrompt) return;
      await deferredPrompt.prompt();
      const choiceResult = await deferredPrompt.userChoice;
      if (choiceResult.outcome === "accepted") {
        console.info("[PWA] User accepted the install prompt");
      }
      deferredPrompt = null;
      window.dispatchEvent(
        new CustomEvent("liferpg:install-available", { detail: { available: false } }),
      );
    };

    const handleAppInstalled = () => {
      console.info("[PWA] LifeRPG installed successfully");
      deferredPrompt = null;
      window.dispatchEvent(
        new CustomEvent("liferpg:install-available", { detail: { available: false } }),
      );
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("liferpg:prompt-install", handlePromptInstall);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("liferpg:prompt-install", handlePromptInstall);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  return null;
}


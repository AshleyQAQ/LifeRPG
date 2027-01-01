import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { AiProviderCard } from "@/components/settings/ai-provider-card";

vi.mock("@/hooks/use-ai", () => {
  return {
    useAi: () => ({
      config: {
        providerId: "mock",
        apiKey: "",
        model: "offline-simulator",
        baseUrl: "",
        enabled: true,
      },
      saveConfig: vi.fn(),
      testConnection: vi.fn().mockResolvedValue({
        success: true,
        message: "Offline Simulator connected. 0ms latency, zero cloud transfer.",
        latencyMs: 1,
      }),
      resetToDefault: vi.fn(),
      isConfigured: true,
      isLoading: false,
    }),
  };
});

describe("AiProviderCard", () => {
  it("renders AI provider engine options", () => {
    render(<AiProviderCard />);
    expect(screen.getByText("AI Game Master & BYOK Settings")).toBeInTheDocument();
    expect(screen.getAllByText("Offline Simulator").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("OpenAI")).toBeInTheDocument();
    expect(screen.getByText("Google Gemini")).toBeInTheDocument();
    expect(screen.getByText("DeepSeek")).toBeInTheDocument();
    expect(screen.getByText("Custom / Local (Ollama)")).toBeInTheDocument();
  });

  it("switches to OpenAI provider and reveals API Key input", async () => {
    const user = userEvent.setup();
    render(<AiProviderCard />);

    const openaiButton = screen.getByRole("button", { name: /OpenAI/i });
    await user.click(openaiButton);

    expect(screen.getByLabelText(/API Key \(BYOK\)/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Model Identifier/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/API Endpoint Base URL/i)).toBeInTheDocument();
  });

  it("tests connection and displays feedback", async () => {
    const user = userEvent.setup();
    render(<AiProviderCard />);

    const testBtn = screen.getByRole("button", { name: /Test Connection/i });
    await user.click(testBtn);

    await waitFor(() => {
      expect(screen.getByRole("status")).toHaveTextContent("Offline Simulator connected");
    });
  });
});

import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { indexedDbJourneyRepository } from "@/data/repositories/indexed-db-journey-repository";
import { resetJourneyState } from "@/hooks/use-journey";
import { resetSkillsState } from "@/hooks/use-skills";
import { SkillTreeManager } from "./skill-tree-manager";
import { makeJourneyFixture } from "@/test/fixtures";

describe("SkillTreeManager", () => {
  beforeEach(async () => {
    window.localStorage.clear();
    await indexedDbJourneyRepository.clear();
    await indexedDbJourneyRepository.save(makeJourneyFixture());
    resetJourneyState();
    resetSkillsState();
  });

  afterEach(async () => {
    window.localStorage.clear();
    await indexedDbJourneyRepository.clear();
    resetJourneyState();
    resetSkillsState();
  });

  it("renders header, stats cards, and mode switcher", async () => {
    render(<SkillTreeManager />);

    expect(await screen.findByRole("heading", { name: "Skill Tree" })).toBeInTheDocument();
    expect(screen.getByText("Total Skills")).toBeInTheDocument();
    expect(screen.getAllByText("Mastered")[0]).toBeInTheDocument();
    expect(screen.getByText("In Progress")).toBeInTheDocument();
    expect(screen.getByText("Hierarchical List")).toBeInTheDocument();
  });

  it("switches to list view and displays hierarchical skills", async () => {
    const user = userEvent.setup();
    render(<SkillTreeManager />);

    const listButton = await screen.findByRole("button", { name: /Hierarchical List/i });
    await user.click(listButton);

    expect(await screen.findByText("Python")).toBeInTheDocument();
    expect(screen.getByText("SQL")).toBeInTheDocument();
    expect(screen.getByText("Statistics")).toBeInTheDocument();
  });

  it("renders demo mode with simulated skill data and banner", async () => {
    const user = userEvent.setup();
    render(<SkillTreeManager isDemo />);

    expect(await screen.findByText(/Demo Mode:/i)).toBeInTheDocument();

    const listButton = screen.getByRole("button", { name: /Hierarchical List/i });
    await user.click(listButton);

    expect(screen.getAllByText("Python").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("Statistics")).toBeInTheDocument();
    expect(screen.getByText("Machine Learning")).toBeInTheDocument();
  });

  it("allows opening the Add Skill modal", async () => {
    const user = userEvent.setup();
    render(<SkillTreeManager />);

    const addBtn = await screen.findByRole("button", { name: /Add Skill Pillar/i });
    await user.click(addBtn);

    expect(await screen.findByRole("heading", { name: "Add New Skill" })).toBeInTheDocument();
    expect(screen.getByLabelText(/Skill Name/i)).toBeInTheDocument();

    // Close modal
    const cancelBtn = screen.getByRole("button", { name: /Cancel/i });
    await user.click(cancelBtn);
    expect(screen.queryByRole("heading", { name: "Add New Skill" })).not.toBeInTheDocument();
  });

  it("creates a new skill and boosts its progress in list view", async () => {
    const user = userEvent.setup();
    render(<SkillTreeManager />);

    // Switch to list view
    const listBtn = await screen.findByRole("button", { name: /Hierarchical List/i });
    await user.click(listBtn);

    // Open add skill modal
    const addBtn = screen.getByRole("button", { name: /Add Skill Pillar/i });
    await user.click(addBtn);

    // Type skill name
    const input = screen.getByLabelText(/Skill Name/i);
    await user.type(input, "Next.js Mastery");

    // Submit form
    const submitBtn = screen.getByRole("button", { name: /Create Skill/i });
    await user.click(submitBtn);

    // Verify it appears in the list
    expect(await screen.findByText("Next.js Mastery")).toBeInTheDocument();

    // Find and click the quick boost button for this skill
    const boostButtons = screen.getAllByRole("button", { name: /\+10%/i });
    await user.click(boostButtons[boostButtons.length - 1]);

    // Verify DB updated
    const loaded = await indexedDbJourneyRepository.load();
    const createdSkill = loaded?.skills.find((s) => s.name === "Next.js Mastery");
    expect(createdSkill).toBeDefined();
    expect(createdSkill?.progress).toBeGreaterThan(0);
  });

  it("selects a skill on canvas and allows boosting via inspector and node button", async () => {
    render(<SkillTreeManager isDemo />);

    // In demo mode, Python node is rendered on canvas
    const pythonNode = await screen.findByTestId("skill-node-demo-python");
    expect(pythonNode).toBeInTheDocument();

    // Click on Statistics node
    const statsNode = screen.getByTestId("skill-node-demo-statistics");
    fireEvent.click(statsNode);

    // Inspector should now display Statistics
    const statInspectors = await screen.findAllByRole("complementary", { name: /Statistics/i });
    expect(statInspectors.length).toBeGreaterThanOrEqual(1);

    // Click +10% directly on Python node's button
    const pythonBoostBtn = screen.getByTestId("boost-btn-demo-python");
    fireEvent.click(pythonBoostBtn);

    // Click on Python node to verify in inspector
    fireEvent.click(pythonNode);
    const pythonInspectors = await screen.findAllByRole("complementary", { name: /Python/i });
    expect(pythonInspectors.length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("75% EXP").length).toBeGreaterThanOrEqual(1); // 65 + 10 = 75
  });
});

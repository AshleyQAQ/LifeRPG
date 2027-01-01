"use client";

import { useMemo } from "react";
import {
  Background,
  BackgroundVariant,
  Controls,
  ReactFlow,
  type Edge,
  type Node,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import { SkillNode } from "@/components/skills/skill-node";
import type { Skill } from "@/types/journey";

export interface SkillTreeViewProps {
  skills: Skill[];
  selectedSkillId?: string | null;
  onSelectSkill: (skill: Skill) => void;
  onQuickBoost?: (skillId: string, amount: number) => void;
}

const nodeTypes = {
  skill: SkillNode,
};

const NODE_WIDTH = 260;
const HORIZONTAL_GAP = 60;
const VERTICAL_GAP = 180;

interface TreeNode {
  skill: Skill;
  children: TreeNode[];
  width: number;
  x: number;
  y: number;
}

/**
 * Calculates hierarchical tree coordinates for all skills.
 * Balances parents over children so trees never overlap.
 */
function layoutTree(skills: Skill[], selectedId?: string | null, onSelect?: (s: Skill) => void, onBoost?: (id: string, amt: number) => void): {
  nodes: Node[];
  edges: Edge[];
} {
  const skillMap = new Map<string, Skill>();
  const childrenMap = new Map<string, Skill[]>();

  skills.forEach((skill) => {
    skillMap.set(skill.id, skill);
    childrenMap.set(skill.id, []);
  });

  const roots: Skill[] = [];

  skills.forEach((skill) => {
    if (skill.parentSkillId && skillMap.has(skill.parentSkillId)) {
      childrenMap.get(skill.parentSkillId)!.push(skill);
    } else {
      roots.push(skill);
    }
  });

  function buildSubtree(skill: Skill, depth: number): TreeNode {
    const rawChildren = childrenMap.get(skill.id) ?? [];
    const children = rawChildren.map((c) => buildSubtree(c, depth + 1));
    const subtreeWidth =
      children.length === 0
        ? NODE_WIDTH
        : children.reduce((sum, c) => sum + c.width, 0) +
          (children.length - 1) * HORIZONTAL_GAP;

    return {
      skill,
      children,
      width: Math.max(NODE_WIDTH, subtreeWidth),
      x: 0,
      y: depth * VERTICAL_GAP + 40,
    };
  }

  function assignPositions(node: TreeNode, leftOffset: number) {
    if (node.children.length === 0) {
      node.x = leftOffset + (node.width - NODE_WIDTH) / 2;
    } else {
      let currentLeft = leftOffset;
      node.children.forEach((child) => {
        assignPositions(child, currentLeft);
        currentLeft += child.width + HORIZONTAL_GAP;
      });
      // Center parent over children
      const firstChild = node.children[0];
      const lastChild = node.children[node.children.length - 1];
      node.x = (firstChild.x + lastChild.x) / 2;
    }
  }

  const treeRoots = roots.map((root) => buildSubtree(root, 0));

  let currentTreeLeft = 40;
  treeRoots.forEach((root) => {
    assignPositions(root, currentTreeLeft);
    currentTreeLeft += root.width + HORIZONTAL_GAP * 1.5;
  });

  const nodes: Node[] = [];
  const edges: Edge[] = [];

  function collectNodesAndEdges(treeNode: TreeNode) {
    const isSelected = treeNode.skill.id === selectedId;
    nodes.push({
      id: treeNode.skill.id,
      type: "skill",
      position: { x: treeNode.x, y: treeNode.y },
      data: {
        skill: treeNode.skill,
        isSelected,
        onSelect,
        onQuickBoost: onBoost,
      },
    });

    treeNode.children.forEach((childNode) => {
      const isMastered =
        childNode.skill.status === "mastered" || childNode.skill.progress >= 100;
      const isLearning =
        childNode.skill.status === "learning" || childNode.skill.progress > 0;

      edges.push({
        id: `e-${treeNode.skill.id}-${childNode.skill.id}`,
        source: treeNode.skill.id,
        target: childNode.skill.id,
        type: "smoothstep",
        animated: isLearning && !isMastered,
        style: {
          stroke: isMastered
            ? "#e2b35c"
            : isLearning
              ? "var(--color-primary)"
              : "var(--color-border)",
          strokeWidth: isMastered || isLearning ? 2 : 1.5,
        },
      });
      collectNodesAndEdges(childNode);
    });
  }

  treeRoots.forEach(collectNodesAndEdges);

  return { nodes, edges };
}

export function SkillTreeView({
  skills,
  selectedSkillId,
  onSelectSkill,
  onQuickBoost,
}: SkillTreeViewProps) {
  const { nodes: computedNodes, edges: computedEdges } = useMemo(() => {
    return layoutTree(skills, selectedSkillId, onSelectSkill, onQuickBoost);
  }, [skills, selectedSkillId, onSelectSkill, onQuickBoost]);

  return (
    <div className="relative h-[620px] w-full rounded-2xl border bg-card/60 backdrop-blur-xs overflow-hidden shadow-inner">
      <ReactFlow
        nodes={computedNodes}
        edges={computedEdges}
        nodeTypes={nodeTypes}
        onNodeClick={(_event, node) => {
          const s = (node.data as Record<string, unknown>)?.skill as Skill | undefined;
          if (s) {
            onSelectSkill(s);
          }
        }}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={true}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        minZoom={0.3}
        maxZoom={1.5}
        proOptions={{ hideAttribution: true }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={18}
          size={1.2}
          color="currentColor"
          className="text-muted-foreground/15"
        />
        <Controls
          showInteractive={false}
          className="!bg-card !border !shadow-sm !rounded-xl !p-0.5"
        />
      </ReactFlow>
    </div>
  );
}

import { useMemo } from "react";

import type { BranchBuilder } from "../../../components/gallery/gallery-cascader/gallery-cascader.types";
import type { UseBranchNestingResult } from "./use-branch-nesting.types";

// 🧩 Hook

/**
 * Nests leaves into branches along their trails.
 */
export function useBranchNesting(): UseBranchNestingResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * Words a category for people: capitalized, dashes and underscores spaced.
     */
    const humanizeCategory = (category: string): string => {
      const spaced = category.replaceAll(/[-_]+/gu, " ");

      return `${spaced.charAt(0).toUpperCase()}${spaced.slice(1)}`;
    };
    /**
     * Orders a trail by category, shape first, then the rest.
     */
    const rankTrail = (trail: readonly string[]): string => {
      const [category = "", ...rest] = trail;

      return [category === "shape" ? "" : category, ...rest].join("/");
    };
    /**
     * Nests ordered entries from a trail depth down under a parent.
     */
    const nestFrom = <Node>(
      entries: readonly Readonly<{ leaf: Node; trail: readonly string[] }>[],
      build: BranchBuilder<Node>,
      position: Readonly<{ depth: number; parent: string }>,
    ): Node[] => {
      const { depth, parent } = position;
      const leaves: Node[] = [];
      const branches = new Map<string, (typeof entries)[number][]>();

      for (const entry of entries) {
        const label = entry.trail[depth];

        if (label === undefined) {
          leaves.push(entry.leaf);
        } else {
          branches.set(label, [...(branches.get(label) ?? []), entry]);
        }
      }

      const nested: Node[] = [];

      for (const [label, members] of branches) {
        const id = parent === "" ? label : `${parent}/${label}`;

        nested.push(
          build({
            children: nestFrom(members, build, {
              depth: depth + 1,
              parent: id,
            }),
            id,
            label: depth === 0 ? humanizeCategory(label) : label,
          }),
        );
      }

      return [...leaves, ...nested];
    };
    /**
     * Nests leaves into branches along their trails, leaves before branches.
     */
    const nestBranches = <Node>(
      entries: readonly Readonly<{ leaf: Node; trail: readonly string[] }>[],
      build: BranchBuilder<Node>,
    ): Node[] => {
      const ordered = entries.toSorted((left, right) =>
        rankTrail(left.trail).localeCompare(rankTrail(right.trail)),
      );

      return nestFrom(ordered, build, { depth: 0, parent: "" });
    };

    return { humanizeCategory, nestBranches };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}

import { createElement, useMemo } from "react";

import { BranchSplitButton } from "../../../../../components/calendar-query/branch-split-button/branch-split-button";
import { SHARED_TAIL } from "../../../../../components/calendar-query/query-cascader/query-cascader.constants";

import type {
  UseSplitItemsDependencies,
  UseSplitItemsResult,
} from "./use-split-items.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Holds toSplitItems, uniqueLeaves.
 */
export function useSplitItems(
  dependencies: Readonly<UseSplitItemsDependencies>,
): UseSplitItemsResult {
  // 🪝 Hooks
  const { countPicked, toggleSplit, toSplitLevel } = dependencies;

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The rows with each parent's split button drawn right of its box.
     */
    const toSplitItems = (
      items: readonly CascaderNode[],
      context: Readonly<{
        leaves: ReadonlyMap<string, readonly string[]>;
        onValueChange: (value: string[]) => void;
        value: readonly string[];
      }>,
    ): CascaderNode[] => {
      const rows: CascaderNode[] = [];

      // A loop rather than a mapping callback keeps the call stacks shallow.
      for (const node of items) {
        const leaves = context.leaves.get(node.value) ?? [];
        const children =
          node.children === undefined
            ? undefined
            : toSplitItems(node.children, context);

        rows.push({
          ...node,
          ...(children === undefined ? {} : { children }),
          ...(leaves.length === 0 || node.disabled === true
            ? {}
            : {
                // The button, then the icon, with a gap so nothing touches the box before them.
                icon: createElement(
                  "span",
                  { className: "ms-1 flex items-center gap-2" },
                  createElement(BranchSplitButton, {
                    level: toSplitLevel(
                      countPicked(leaves, context.value),
                      leaves.length,
                    ),
                    name: node.label,
                    onToggle: () => {
                      context.onValueChange(toggleSplit(leaves, context.value));
                    },
                    total: leaves.length,
                  }),
                  node.icon,
                ),
              }),
        });
      }

      return rows;
    };
    /**
     * The leaves beneath some rows, a tag.
     */
    const uniqueLeaves = (
      children: readonly CascaderNode[],
      leaves: ReadonlyMap<string, readonly string[]>,
    ): string[] => {
      const unique = new Map<string, string>();

      for (const child of children) {
        for (const leaf of leaves.get(child.value) ?? []) {
          const tag = leaf.replace(SHARED_TAIL, "");

          unique.set(tag, unique.get(tag) ?? leaf);
        }
      }

      return [...unique.values()];
    };

    return { toSplitItems, uniqueLeaves };
  }, [toSplitLevel, countPicked, toggleSplit]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}

import { createElement, useMemo } from "react";

import { BranchSplitButton } from "../../../../../components/calendar-query/branch-split-button/branch-split-button";
import { ParentBox } from "../../../../../components/calendar-query/query-cascader/components/parent-box/parent-box";
import { useCascaderSplit } from "../../../use-cascader-split/use-cascader-split";
import { useSplitLevel } from "../../../use-split-level/use-split-level";

import type { ParentContext } from "../../../../../components/calendar-query/query-cascader/query-cascader.types";
import type {
  UseParentRowDependencies,
  UseParentRowResult,
} from "./use-parent-row.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Holds toParentItems, toParentRow.
 */
export function useParentRow(
  dependencies: Readonly<UseParentRowDependencies>,
): UseParentRowResult {
  // 🪝 Hooks
  const { toBoxState, toCountBadge, toggleParentBox } = dependencies;

  const { countPicked } = useCascaderSplit();

  const { toSplitLevel } = useSplitLevel();

  const { toggleSplit } = useCascaderSplit();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The rows with a box at every parent's head.
     */
    const toParentItems = (
      items: readonly CascaderNode[],
      context: Readonly<ParentContext>,
    ): CascaderNode[] => {
      const rows: CascaderNode[] = [];

      // A loop rather than a mapping callback keeps the call stacks shallow.
      for (const node of items) {
        rows.push(
          (node.children ?? []).length === 0
            ? node
            : toParentRow(node, context),
        );
      }

      return rows;
    };
    /**
     * A parent's row: its children likewise, its icon led by its box.
     */
    const toParentRow = (
      node: CascaderNode,
      context: Readonly<ParentContext>,
    ): CascaderNode => {
      const leaves = context.leaves.get(node.value) ?? [];
      const picked = countPicked(leaves, context.value);

      return {
        ...node,
        children: toParentItems(node.children ?? [], context),
        icon: createElement(
          "span",
          { className: "ms-1 flex items-center gap-2" },
          createElement(ParentBox, {
            disabled: !context.canPick(node),
            name: node.label,
            onToggle: () => {
              context.onValueChange(toggleParentBox(node, context));
            },
            radio: node.radio,
            state: toBoxState(node, context),
          }),
          context.split && leaves.length > 0
            ? createElement(BranchSplitButton, {
                level: toSplitLevel(
                  countPicked(leaves, context.value),
                  leaves.length,
                ),
                name: node.label,
                onToggle: () => {
                  context.onValueChange(toggleSplit(leaves, context.value));
                },
                total: leaves.length,
              })
            : null,
          node.icon,
        ),
        trailing: toCountBadge(picked, leaves.length),
      };
    };

    return { toParentItems };
  }, [
    countPicked,
    toggleParentBox,
    toBoxState,
    toSplitLevel,
    toggleSplit,
    toCountBadge,
  ]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}

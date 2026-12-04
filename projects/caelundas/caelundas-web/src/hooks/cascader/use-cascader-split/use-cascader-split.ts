import { useMemo } from "react";

import { useCascaderOrder } from "../use-query-cascader/hooks/use-cascader-order/use-cascader-order";
import { useSplitLevel } from "../use-split-level/use-split-level";

import { useSplitItems } from "./hooks/use-split-items/use-split-items";
import { useToggleSplit } from "./hooks/use-toggle-split/use-toggle-split";

import type { PickModel } from "../../../components/calendar-query/query-cascader/query-cascader.types";
import type { UseCascaderSplitResult } from "./use-cascader-split.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Builds a branch's split button and toggles its leaves.
 */
export function useCascaderSplit(): UseCascaderSplitResult {
  // 🪝 Hooks

  const { toSplitLevel } = useSplitLevel();

  const { countPicked, isSplitFull, toggleSplit } = useToggleSplit();

  const { toSplitItems, uniqueLeaves } = useSplitItems({
    countPicked,
    toggleSplit,
    toSplitLevel,
  });

  const { listPostOrder } = useCascaderOrder();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * Each branch's leaves: rows that can be picked with none beneath.
     */
    const listBranchLeaves = (
      items: readonly CascaderNode[],
      canPick: (node: CascaderNode) => boolean,
    ): Map<string, string[]> => {
      const branches = new Map<string, string[]>();
      const leaves = new Map<string, string[]>();

      for (const node of listPostOrder(items)) {
        const children = node.children ?? [];

        if (children.length > 0) {
          const below = uniqueLeaves(children, leaves);

          branches.set(node.value, below);
          leaves.set(node.value, below);
        } else if (canPick(node)) {
          leaves.set(node.value, [node.value]);
        }
      }

      return branches;
    };
    /**
     * How a multi-pick list settles picks when a branch box is its.
     */
    const createTagPickModel = (
      context: Readonly<{
        canPick: (node: CascaderNode) => boolean;
        value: readonly string[];
      }>,
    ): PickModel => {
      const isOffered = context.canPick;

      return {
        isOffered,
        selectable: isOffered,
        settle: (next) => [...next],
        shown: [...context.value],
      };
    };

    return {
      countPicked,
      createTagPickModel,
      isSplitFull,
      listBranchLeaves,
      toggleSplit,
      toSplitItems,
    };
  }, [
    toSplitLevel,
    listPostOrder,
    countPicked,
    isSplitFull,
    toggleSplit,
    toSplitItems,
    uniqueLeaves,
  ]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}

import { useMemo } from "react";

import { useCascaderSplit } from "../../../use-cascader-split/use-cascader-split";
import { useQueryCascader } from "../../../use-query-cascader/use-query-cascader";

import type { PickModel } from "../../../../../components/calendar-query/query-cascader/query-cascader.types";
import type {
  UseRowItemsDependencies,
  UseRowItemsResult,
} from "./use-row-items.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Holds toRowItems.
 */
export function useRowItems(
  dependencies: Readonly<UseRowItemsDependencies>,
): UseRowItemsResult {
  // 🪝 Hooks
  const { toParentItems } = dependencies;

  const { toRows } = useQueryCascader();

  const { listBranchLeaves } = useCascaderSplit();

  const { toSplitItems } = useCascaderSplit();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The rows of a multi-pick list: radios for one pick, parent boxes.
     */
    const toRowItems = (
      items: readonly CascaderNode[],
      model: PickModel,
      context: Readonly<{
        branchBoxes?: boolean | undefined;
        branchSplit?: boolean | undefined;
        onValueChange: (value: string[]) => void;
        parentBoxes?: boolean | undefined;
        radio?: boolean | undefined;
        value: readonly string[];
      }>,
    ): CascaderNode[] => {
      const rows = toRows(items, context.radio);
      const split = context.branchSplit === true;
      const leaves = listBranchLeaves(items, model.isOffered);

      if (context.parentBoxes === true) {
        // A branch box with no split button is no pick of its own.
        const derived = context.branchBoxes === true && !split;

        return toParentItems(rows, {
          canPick: derived ? () => false : model.isOffered,
          leaves,
          onValueChange: context.onValueChange,
          split,
          value: context.value,
        });
      }

      return split
        ? toSplitItems(rows, {
            leaves,
            onValueChange: context.onValueChange,
            value: context.value,
          })
        : rows;
    };

    return { toRowItems };
  }, [toRows, listBranchLeaves, toParentItems, toSplitItems]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}

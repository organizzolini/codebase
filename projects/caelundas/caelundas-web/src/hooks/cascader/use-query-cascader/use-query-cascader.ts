import { useMemo } from "react";

import { useCascaderAncestors } from "./hooks/use-cascader-ancestors/use-cascader-ancestors";
import { useCascaderCover } from "./hooks/use-cascader-cover/use-cascader-cover";
import { useCascaderHidden } from "./hooks/use-cascader-hidden/use-cascader-hidden";
import { useCascaderOrder } from "./hooks/use-cascader-order/use-cascader-order";
import { usePickModel } from "./hooks/use-pick-model/use-pick-model";

import type { UseQueryCascaderResult } from "./use-query-cascader.types";
import type { CascaderNode } from "@codebase/presentation";
import type { KeyboardEvent } from "react";

// 🧩 Hook

/**
 * Settles the cascader's picks, rows, expansion and keys.
 */
export function useQueryCascader(): UseQueryCascaderResult {
  // 🪝 Hooks

  const { listPostOrder, toExpansion, toRadioItems, toRows } =
    useCascaderOrder();

  const { coverOf, findLeftTarget } = useCascaderCover();

  const { findAncestorValues, findCascaderItem, findFullBranches } =
    useCascaderAncestors({ coverOf, listPostOrder });

  const {
    keepHiddenValues,
    listOpenBranches,
    resolveExpansion,
    resolveSelectable,
    settleFullBranches,
  } = useCascaderHidden({ listPostOrder, toExpansion });

  const { createPickModel } = usePickModel({
    findFullBranches,
    listPostOrder,
    settleFullBranches,
  });

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * Left closes an open row, else moves to and closes its parent.
     */
    const closeParentOnLeft = (
      event: KeyboardEvent<HTMLDivElement>,
      context: Readonly<{
        current: readonly string[];
        items: readonly CascaderNode[];
        update: (expanded: string[]) => void;
      }>,
    ): void => {
      const field = event.target;

      if (
        event.key !== "ArrowLeft" ||
        !(field instanceof HTMLInputElement) ||
        field.value !== "" ||
        field.selectionStart !== 0
      ) {
        return;
      }

      const rows = [
        ...event.currentTarget.querySelectorAll<HTMLElement>(
          '[role="treeitem"]',
        ),
      ];
      const target = findLeftTarget(
        context.items,
        context.current,
        rows.findIndex((row) => Object.hasOwn(row.dataset, "highlighted")),
      );

      if (target === undefined) {
        return;
      }

      event.preventDefault();
      event.stopPropagation();

      // Up, row by row, while the rows between are still drawn.
      for (let step = 0; step < target.steps; step += 1) {
        field.dispatchEvent(
          new KeyboardEvent("keydown", {
            bubbles: true,
            cancelable: true,
            key: "ArrowUp",
          }),
        );
      }

      context.update(
        context.current.filter((value) => value !== target.parent),
      );
    };

    return {
      closeParentOnLeft,
      createPickModel,
      findAncestorValues,
      findCascaderItem,
      findFullBranches,
      findLeftTarget,
      keepHiddenValues,
      listOpenBranches,
      listPostOrder,
      resolveExpansion,
      resolveSelectable,
      settleFullBranches,
      toExpansion,
      toRadioItems,
      toRows,
    };
  }, [
    toRadioItems,
    toRows,
    toExpansion,
    listPostOrder,
    settleFullBranches,
    resolveSelectable,
    resolveExpansion,
    listOpenBranches,
    keepHiddenValues,
    findLeftTarget,
    findFullBranches,
    findCascaderItem,
    findAncestorValues,
    createPickModel,
  ]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}

import { useMemo } from "react";

import { useCascaderSplit } from "../use-cascader-split/use-cascader-split";
import { useQueryCascader } from "../use-query-cascader/use-query-cascader";

import { useCascaderLabels } from "./hooks/use-cascader-labels/use-cascader-labels";
import { useParentCount } from "./hooks/use-parent-count/use-parent-count";
import { useParentRow } from "./hooks/use-parent-row/use-parent-row";
import { usePressHandlers } from "./hooks/use-press-handlers/use-press-handlers";
import { useRowItems } from "./hooks/use-row-items/use-row-items";

import type { PickModel } from "../../../components/calendar-query/query-cascader/query-cascader.types";
import type { UseCascaderPressResult } from "./use-cascader-press.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Builds the cascader's rows and handles its presses.
 */
export function useCascaderPress(): UseCascaderPressResult {
  // 🪝 Hooks

  const { createPressHandlers, keepParentPicks } = usePressHandlers();

  const { toBoxState, toCountBadge, toggleParentBox } = useParentCount();

  const { toParentItems } = useParentRow({
    toBoxState,
    toCountBadge,
    toggleParentBox,
  });

  const { toRowItems } = useRowItems({ toParentItems });

  const { toRowLabel, toSharedProperties } = useCascaderLabels();

  const { createTagPickModel } = useCascaderSplit();

  const { createPickModel, resolveSelectable } = useQueryCascader();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * How the list reads and settles picks.
     */
    const toPickModel = (
      items: readonly CascaderNode[],
      context: Readonly<{
        branchBoxes: boolean | undefined;
        branchSplit: boolean | undefined;
        cascade: boolean;
        parentBoxes?: boolean | undefined;
        selectable: ((node: CascaderNode) => boolean) | undefined;
        value: readonly string[];
      }>,
    ): PickModel => {
      const selection = resolveSelectable(context.cascade, context.selectable);
      const canPick = (node: CascaderNode): boolean =>
        typeof selection === "function"
          ? selection(node)
          : selection === "any" || (node.children ?? []).length === 0;
      const model =
        context.branchSplit === true
          ? createTagPickModel({ canPick, value: context.value })
          : createPickModel(items, {
              branchBoxes: context.branchBoxes,
              canPick,
              selection,
              value: context.value,
            });

      // With a box of their own a parent is never a pick of the list's, so a press on it opens it.
      return context.parentBoxes === true
        ? {
            ...model,
            selectable: (node) =>
              (node.children ?? []).length === 0 && model.isOffered(node),
          }
        : model;
    };

    return {
      createPressHandlers,
      keepParentPicks,
      toBoxState,
      toCountBadge,
      toggleParentBox,
      toParentItems,
      toPickModel,
      toRowItems,
      toRowLabel,
      toSharedProperties,
    };
  }, [
    createTagPickModel,
    createPickModel,
    resolveSelectable,
    toSharedProperties,
    toRowLabel,
    toggleParentBox,
    toBoxState,
    toCountBadge,
    toParentItems,
    toRowItems,
    keepParentPicks,
    createPressHandlers,
  ]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}

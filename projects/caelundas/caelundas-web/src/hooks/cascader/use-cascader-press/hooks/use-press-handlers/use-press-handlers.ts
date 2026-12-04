import { useMemo } from "react";

import { useQueryCascader } from "../../../use-query-cascader/use-query-cascader";

import type { PickModel } from "../../../../../components/calendar-query/query-cascader/query-cascader.types";
import type { UsePressHandlersResult } from "./use-press-handlers.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Settles a press on a row, keeping parent picks.
 */
export function usePressHandlers(): UsePressHandlersResult {
  // 🪝 Hooks
  const { findCascaderItem } = useQueryCascader();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The picks with each earlier pick of a parent put back.
     */
    const keepParentPicks = (
      settled: readonly string[],
      previous: readonly string[],
      items: readonly CascaderNode[],
    ): string[] => {
      const kept = previous.filter(
        (value) =>
          !settled.includes(value) &&
          (findCascaderItem(items, value)?.children ?? []).length > 0,
      );

      return [...settled, ...kept];
    };
    /**
     * What a change of values does: picks as the model settles them.
     */
    const createPressHandlers = (
      context: Readonly<{
        items: readonly CascaderNode[];
        model: PickModel;
        onValueChange: (value: string[]) => void;
        parentBoxes: boolean | undefined;
        value: readonly string[];
      }>,
    ): { handleValueChange: (next: string[]) => void } => {
      const { items, model, onValueChange, parentBoxes, value } = context;

      return {
        handleValueChange: (next) => {
          const settled = model.settle(next);

          onValueChange(
            parentBoxes === true
              ? keepParentPicks(settled, value, items)
              : settled,
          );
        },
      };
    };

    return { createPressHandlers, keepParentPicks };
  }, [findCascaderItem]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}

import { useMemo } from "react";

import { useMoveItem } from "../../../use-move-item/use-move-item";

import type { GroupSort } from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.types";
import type { SortChipProperties } from "../../../../../components/calendar-query/calendar-sort-strip/components/sort-chip/sort-chip";
import type {
  UseSortChipActionsDependencies,
  UseSortChipActionsResult,
} from "./use-sort-chip-actions.types";

// 🧩 Hook

/**
 * Builds what a sort chip does.
 */
export function useSortChipActions(
  dependencies: Readonly<UseSortChipActionsDependencies>,
): UseSortChipActionsResult {
  // 🪝 Hooks
  const { flipSortAt } = dependencies;

  const { moveListItem } = useMoveItem();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** What a sort's chip does: flip, move left or right. */
    const createSortChipActions = (
      sorts: readonly GroupSort[],
      index: number,
      context: Readonly<{
        isDefault: boolean;
        onSortChange: (sort: GroupSort[] | undefined) => void;
      }>,
    ): Pick<
      SortChipProperties,
      "onFlip" | "onMoveLeft" | "onMoveRight" | "onOnly" | "onRemove"
    > => {
      const { isDefault, onSortChange } = context;
      const current = sorts[index];

      return {
        onFlip: () => {
          onSortChange(flipSortAt(sorts, index));
        },
        onMoveLeft:
          index === 0
            ? undefined
            : () => {
                onSortChange(moveListItem(sorts, index, -1));
              },
        onMoveRight:
          index === sorts.length - 1
            ? undefined
            : () => {
                onSortChange(moveListItem(sorts, index, 1));
              },
        onOnly:
          sorts.length === 1 || current === undefined
            ? undefined
            : () => {
                onSortChange([current]);
              },
        onRemove: isDefault
          ? undefined
          : () => {
              onSortChange(
                sorts.length === 1
                  ? undefined
                  : sorts.filter((_, position) => position !== index),
              );
            },
      };
    };

    return { createSortChipActions };
  }, [flipSortAt, moveListItem]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}

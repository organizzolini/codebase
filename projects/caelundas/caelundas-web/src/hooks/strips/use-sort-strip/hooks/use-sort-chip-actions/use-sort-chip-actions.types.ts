import type { GroupSort } from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.types";
import type { SortChipProperties } from "../../../../../components/calendar-query/calendar-sort-strip/components/sort-chip/sort-chip";
import type { UseSortItemsResult } from "../use-sort-items/use-sort-items.types";

// 🏷️ Types

/** What the hook takes from the hooks beside it. */
export interface UseSortChipActionsDependencies {
  flipSortAt: UseSortItemsResult["flipSortAt"];
}

/**
 * Builds what a sort chip does.
 */
export interface UseSortChipActionsResult {
  /**
   * What a sort's chip does: flip, move left or right, keep only, or remove, where it can.
   */
  createSortChipActions: (
    sorts: readonly GroupSort[],
    index: number,
    context: Readonly<{
      isDefault: boolean;
      onSortChange: (sort: GroupSort[] | undefined) => void;
    }>,
  ) => Pick<
    SortChipProperties,
    "onFlip" | "onMoveLeft" | "onMoveRight" | "onOnly" | "onRemove"
  >;
  // TODO: Declare what the hook returns.
}

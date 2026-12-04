import type { TagShape } from "../../../../../components/calendar-query/filter-tag-editor/event-filter-tag-tree.types";
import type { UseTagTreeRowsResult } from "../use-tag-tree-rows/use-tag-tree-rows.types";
import type { FilterOption } from "@codebase/presentation";

// 🏷️ Types

/** What the hook takes from the hooks beside it. */
export interface UseTagTreePicksDependencies {
  numberAt: UseTagTreeRowsResult["numberAt"];
}

/**
 * Holds fillFromLeaves, leafIdsIn, isTakenIn, readPicks.
 */
export interface UseTagTreePicksResult {
  /**
   * Marks every tag whose own tags are all covered, working up from the tags with none beneath them.
   */
  fillFromLeaves: (shape: TagShape, covered: readonly boolean[]) => boolean[];
  /**
   * The tags with none beneath them in the subtree at an index, by id.
   */
  leafIdsIn: (
    items: readonly FilterOption[],
    shape: TagShape,
    index: number,
  ) => Set<string>;
  /**
   * The fewest tags that cover every full tag, one another pick takes in dropped.
   */
  readPicks: (
    items: readonly FilterOption[],
    shape: TagShape,
    full: readonly boolean[],
  ) => string[];
  // TODO: Declare what the hook returns.
}

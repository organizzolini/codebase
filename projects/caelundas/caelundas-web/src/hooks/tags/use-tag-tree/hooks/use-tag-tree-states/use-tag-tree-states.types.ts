import type { TagCheckState } from "../../../../../components/calendar-query/filter-tag-editor/event-filter-tag-tree.types";
import type { UseTagTreeLeavesResult } from "../use-tag-tree-leaves/use-tag-tree-leaves.types";
import type { UseTagTreePicksResult } from "../use-tag-tree-picks/use-tag-tree-picks.types";
import type { UseTagTreeRowsResult } from "../use-tag-tree-rows/use-tag-tree-rows.types";
import type { FilterOption } from "@codebase/presentation";

// 🏷️ Types

/** What the hook takes from the hooks beside it. */
export interface UseTagTreeStatesDependencies {
  coverLeaves: UseTagTreeLeavesResult["coverLeaves"];
  fillFromLeaves: UseTagTreePicksResult["fillFromLeaves"];
  leafIdsIn: UseTagTreePicksResult["leafIdsIn"];
  measureTags: UseTagTreeLeavesResult["measureTags"];
  numberAt: UseTagTreeRowsResult["numberAt"];
  readPicks: UseTagTreePicksResult["readPicks"];
  setLeavesById: UseTagTreeLeavesResult["setLeavesById"];
}

/**
 * Holds toggleTag, readAlsoUnder, getTagStates.
 */
export interface UseTagTreeStatesResult {
  /**
   * Each tag's state for the picks, where picking a tag picks all beneath it: checked, partial, or unchecked.
   */
  getTagStates: (
    items: readonly FilterOption[],
    selected: readonly unknown[],
  ) => Map<string, TagCheckState>;
  /**
   * Reads the other parents of a tag listed under several, as paths from the root; none for a tag with one.
   */
  readAlsoUnder: (item: FilterOption) => readonly string[];
  /**
   * Toggles a tag with everything beneath it, then the tags above follow; picks are the fewest tags that cover them.
   */
  toggleTag: (
    items: readonly FilterOption[],
    selected: readonly unknown[],
    id: string,
  ) => string[];
  // TODO: Declare what the hook returns.
}

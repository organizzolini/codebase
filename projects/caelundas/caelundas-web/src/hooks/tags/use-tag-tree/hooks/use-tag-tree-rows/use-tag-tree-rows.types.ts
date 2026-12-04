import type {
  TagCheckState,
  TagTreeRow,
} from "../../../../../components/calendar-query/filter-tag-editor/event-filter-tag-tree.types";
import type { UseTagTreeNamesResult } from "../use-tag-tree-names/use-tag-tree-names.types";
import type { FilterOption } from "@codebase/presentation";

// 🏷️ Types

/** What the hook takes from the hooks beside it. */
export interface UseTagTreeRowsDependencies {
  countSelectedBelow: UseTagTreeNamesResult["countSelectedBelow"];
  readFolder: UseTagTreeNamesResult["readFolder"];
  readName: UseTagTreeNamesResult["readName"];
}

/**
 * Holds toTagTreeRows, toTagTreeRow, numberAt.
 */
export interface UseTagTreeRowsResult {
  /**
   * Reads a number from a list the caller has filled to that index.
   */
  numberAt: (list: readonly number[], index: number) => number;
  /**
   * Lays tags out as the picker draws them, depth first, leaving out tags beneath a closed one; `showAll` lists every tag.
   */
  toTagTreeRows: (
    items: readonly FilterOption[],
    options: Readonly<{
      expanded: ReadonlySet<string>;
      selected: readonly unknown[];
      showAll: boolean;
      /**
       * Each tag's check state: picking a tag takes everything beneath it.
       */
      states?: ReadonlyMap<string, TagCheckState>;
    }>,
  ) => TagTreeRow[];
  // TODO: Declare what the hook returns.
}

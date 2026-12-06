import type {
  TagCheckState,
  TagTreeRow,
} from "../../../../../components/controls/filter-tag-editor/event-filter-tag-tree.types";
import type { FilterOption } from "@codebase/presentation";

// 🏷️ Types

/**
 * How to lay the tags out as rows.
 */
export interface TagRowsOptions {
  /**
   * The ids of the tags that are open.
   */
  expanded: ReadonlySet<string>;
  /**
   * The picks.
   */
  selected: readonly unknown[];
  /**
   * Lists every tag, leaving none out beneath a closed one.
   */
  showAll: boolean;
  /**
   * Each tag's check state: picking a tag takes everything beneath it.
   */
  states?: ReadonlyMap<string, TagCheckState>;
}

/**
 * What the tag picker needs to draw its rows.
 */
export interface UseTagRowsResult {
  /**
   * Lays tags out as the picker draws them, depth first.
   */
  toTagTreeRows: (
    items: readonly FilterOption[],
    options: Readonly<TagRowsOptions>,
  ) => TagTreeRow[];
}

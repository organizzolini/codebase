import type { TagShape } from "../../../../../components/controls/filter-tag-editor/event-filter-tag-tree.types";
import type { FilterOption } from "@codebase/presentation";

// 🏷️ Types

/**
 * What the tree hooks need to cover tags with picks.
 */
export interface UseTagCoverResult {
  /**
   * Marks the tags with none beneath them that the picks cover.
   */
  coverLeaves: (
    items: readonly FilterOption[],
    selected: readonly unknown[],
    shape: TagShape,
  ) => boolean[];
  /**
   * Marks every tag whose own tags are all covered.
   */
  fillFromLeaves: (shape: TagShape, covered: readonly boolean[]) => boolean[];
  /**
   * Reads the fewest tags that cover every full tag.
   */
  readPicks: (
    items: readonly FilterOption[],
    shape: TagShape,
    full: readonly boolean[],
  ) => string[];
  /**
   * Sets every leaf listed under one of the ids to a value.
   */
  setLeavesById: (
    tags: Readonly<{ items: readonly FilterOption[]; shape: TagShape }>,
    covered: boolean[],
    change: Readonly<{ ids: ReadonlySet<string>; value: boolean }>,
  ) => void;
}

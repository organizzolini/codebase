import type { TagShape } from "../../../../../components/calendar-query/filter-tag-editor/event-filter-tag-tree.types";
import type { UseTagTreeRowsResult } from "../use-tag-tree-rows/use-tag-tree-rows.types";
import type { FilterOption } from "@codebase/presentation";

// 🏷️ Types

/** What the hook takes from the hooks beside it. */
export interface UseTagTreeLeavesDependencies {
  numberAt: UseTagTreeRowsResult["numberAt"];
}

/**
 * Holds measureTags, setLeavesById, coverLeaves.
 */
export interface UseTagTreeLeavesResult {
  /**
   * Marks the tags with none beneath them that the picks cover: those picked, and those beneath a tag picked.
   */
  coverLeaves: (
    items: readonly FilterOption[],
    selected: readonly unknown[],
    shape: TagShape,
  ) => boolean[];
  /**
   * Finds where each tag's own tags end in the depth-first list, and which tags have none.
   */
  measureTags: (items: readonly FilterOption[]) => TagShape;
  /**
   * Sets every leaf listed under one of `ids` to `value`: a tag under two parents is one tag, wherever it is listed.
   */
  setLeavesById: (
    tags: Readonly<{ items: readonly FilterOption[]; shape: TagShape }>,
    covered: boolean[],
    change: Readonly<{ ids: ReadonlySet<string>; value: boolean }>,
  ) => void;
  // TODO: Declare what the hook returns.
}

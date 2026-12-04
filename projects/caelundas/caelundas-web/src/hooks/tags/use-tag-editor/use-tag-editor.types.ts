import type { TagTreeRow } from "../../../components/calendar-query/filter-tag-editor/event-filter-tag-tree.types";

// 🏷️ Types

/**
 * Describes a tag row's handle, pick count and other parents.
 */
export interface UseTagEditorResult {
  /**
   * What a row's handle does, as its accessible name.
   */
  describeHandle: (row: TagTreeRow) => string;
  /**
   * Whether a row shows how many tags beneath it are picked.
   */
  showsPickCount: (row: TagTreeRow) => boolean;
  // TODO: Declare what the hook returns.
}

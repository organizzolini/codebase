import type { FilterOption } from "@codebase/presentation";

// 🏷️ Types

/**
 * Focuses a neighboring row and drops folders from the picks.
 */
export interface UsePickerRowsResult {
  /**
   * Moves focus to the row a number of rows from an element.
   */
  focusSibling: (element: HTMLElement, step: number) => void;
  /**
   * The options that are tags to pick, leaving out the folders.
   */
  withoutFolders: (items: readonly FilterOption[]) => FilterOption[];
  // TODO: Declare what the hook returns.
}

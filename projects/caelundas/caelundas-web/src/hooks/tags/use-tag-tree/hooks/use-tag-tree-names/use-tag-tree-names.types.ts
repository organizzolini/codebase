import type { FilterOption } from "@codebase/presentation";

// 🏷️ Types

/**
 * Holds readFolder, readName, countSelectedBelow.
 */
export interface UseTagTreeNamesResult {
  /**
   * Counts the picked tags beneath the tag at an index.
   */
  countSelectedBelow: (
    items: readonly FilterOption[],
    position: Readonly<{ depth: number; index: number }>,
    selected: readonly unknown[],
  ) => number;
  /**
   * Whether a tag option is a folder: listed to open its tags, but not offered to pick.
   */
  readFolder: (item: FilterOption) => boolean;
  /**
   * Reads the name a tag's row shows: its own, or its label for an option that carries none.
   */
  readName: (item: FilterOption) => string;
  // TODO: Declare what the hook returns.
}

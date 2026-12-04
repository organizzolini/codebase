import type { SplitLevel } from "../../../components/calendar-query/branch-split-button/branch-split-button.types";

// 🏷️ Types

/**
 * Counts a branch's picks and tells how much of it is picked.
 */
export interface UseSplitLevelResult {
  /**
   * The count chip's text.
   */
  toCountText: (picked: number, total: number) => string | undefined;
  /**
   * How much of a parent's leaves is picked: none, some or all.
   */
  toSplitLevel: (picked: number, total: number) => SplitLevel;
  // TODO: Declare what the hook returns.
}

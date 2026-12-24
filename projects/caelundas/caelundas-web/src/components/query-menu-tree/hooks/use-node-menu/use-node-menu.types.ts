import type { MouseEvent, SyntheticEvent } from "react";

// 🏷️ Types

/**
 * What a row's counts and buttons need.
 */
export interface UseNodeMenuResult {
  /**
   * Counts how many of some tags are in the picks.
   */
  countPicked: (tags: readonly string[], value: readonly string[]) => number;
  /**
   * Keeps a press or key from reaching the row beneath.
   */
  keepPress: (event: SyntheticEvent) => void;
  /**
   * Keeps a press to the button alone, and the focus where it was.
   */
  swallowPress: (event: MouseEvent) => void;
  /**
   * Words the picked count as picked over total, or nothing for none.
   */
  toCountText: (picked: number, total: number) => string | undefined;
}

import type { SplitLevel } from "./branch-split-button.types";

// 🌎 Public Functions

/**
 * The count chip's text: the leaves picked beneath a parent over all of them, or nothing when none is.
 */
export function toCountText(picked: number, total: number): string | undefined {
  return picked === 0 ? undefined : `${String(picked)}/${String(total)}`;
}

/**
 * How much of a parent's leaves is picked: none, some or all; a parent with no leaves has none.
 */
export function toSplitLevel(picked: number, total: number): SplitLevel {
  if (picked === 0) {
    return "none";
  }

  return picked >= total ? "all" : "some";
}

// 🔏 Private Functions

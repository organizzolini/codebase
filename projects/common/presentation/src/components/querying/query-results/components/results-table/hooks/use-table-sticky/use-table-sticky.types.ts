import type { RefCallback as ReferenceCallback } from "react";

// 🏷️ Types

/**
 * How a row is drawn under the headings stuck over it.
 */
export interface StickyPlan {
  clip: string;
  /** Its divider's color. */
  line: string;
  shift: string;
}

/**
 * Where a row is, from the top of its scrolling box.
 */
export interface StickyRow {
  /** A heading's; other rows have none. */
  depth: number | undefined;
  height: number;
  top: number;
}

/**
 * What table sticky gives.
 */
export interface UseTableStickyResult {
  /** The ref of the box the rows scroll in, just after the header's. */
  attach: ReferenceCallback<HTMLElement>;
}

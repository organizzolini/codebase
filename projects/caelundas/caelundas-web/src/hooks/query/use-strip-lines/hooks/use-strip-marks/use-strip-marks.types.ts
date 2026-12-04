import type { StripLineFlags } from "../../use-strip-lines.types";

// 🏷️ Types

/**
 * Marks the lines a strip wraps onto.
 */
export interface UseStripMarksResult {
  /**
   * The nearest ancestor that draws a box.
   */
  getBoxElement: (root: HTMLElement) => HTMLElement;
  /**
   * Reads where each item's line begins and ends from its top edge.
   */
  getLineFlags: (tops: readonly number[]) => StripLineFlags[];
  /**
   * Flags the items that open and close a line.
   */
  markStripLines: (root: HTMLElement) => void;
  // TODO: Declare what the hook returns.
}

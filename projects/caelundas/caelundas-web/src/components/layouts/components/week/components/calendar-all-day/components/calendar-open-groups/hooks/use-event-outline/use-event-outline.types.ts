import type { CSSProperties } from "react";

// 🏷️ Types

/**
 * What event outline gives.
 */
export interface UseEventOutlineResult {
  /**
   * The outline of nested cards and pills: the foreground at low.
   */
  getEventOutline: () => CSSProperties;
}

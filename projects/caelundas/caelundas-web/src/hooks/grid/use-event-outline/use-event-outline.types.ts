import type { CSSProperties } from "react";

// 🏷️ Types

/**
 * The outline of nested cards and pills.
 */
export interface UseEventOutlineResult {
  /**
   * The outline of nested cards and pills: the foreground at low alpha, so it suits any tint.
   */
  getEventOutline: () => CSSProperties;
  // TODO: Declare what the hook returns.
}

import type { MouseEvent } from "react";

// 🏷️ Types

/**
 * The click handler of a menu.
 */
export interface UseMenuClickResult {
  /**
   * Stops a click, which a menu is a React child of.
   */
  stopMenuClick: (event: MouseEvent) => void;
}

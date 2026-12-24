import type { KeyboardEvent, MouseEvent } from "react";

// 🏷️ Types

/**
 * The click and key handlers of a menu.
 */
export interface UseMenuClickResult {
  /** Stops a key of a tree within a menu, bar the leaving ones. */
  keepMenuKeys: (event: KeyboardEvent) => void;
  /**
   * Stops a click, which a menu is a React child of.
   */
  stopMenuClick: (event: MouseEvent) => void;
}

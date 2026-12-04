import type { MouseEvent } from "react";

// 🏷️ Types

/**
 * Keeps a click in the menu from reaching its event.
 */
export interface UseMenuClickResult {
  /**
   * Stops a menu click from reaching its event.
   */
  stopMenuClick: (event: MouseEvent) => void;
  // TODO: Declare what the hook returns.
}

import type { MouseEvent } from "react";

// 🌎 Public Functions

/**
 * Keeps a click in the menu from reaching the event it opened on, which the menu is a React child of.
 */
export function stopMenuClick(event: MouseEvent): void {
  event.stopPropagation();
}

// 🔏 Private Functions

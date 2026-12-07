import type { UseCalendarToolbarResult } from "./use-calendar-toolbar.types";
import type { ReactNode } from "react";

// 🧩 Hook

/**
 * Gives whether a slot the page handed the toolbar holds anything to draw.
 */
export function useCalendarToolbar(): UseCalendarToolbarResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { hasContent };
}

// 🔏 Private Functions

/**
 * Whether a slot the page handed the toolbar holds anything to draw.
 */
function hasContent(node: ReactNode): boolean {
  return node !== undefined && node !== null;
}

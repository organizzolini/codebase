import { INDENT_REM } from "../../../components/layouts/layout-database-table/layout-database-table.constants";

import type { UseEventIndentResult } from "./use-event-indent.types";

// 🧩 Hook

/**
 * Gives how far in an event's first cell is padded, from its group's indent.
 */
export function useEventIndent(): UseEventIndentResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { getEventIndent };
}

// 🔏 Private Functions

/**
 * How far in from the left an event's first cell is padded, as a CSS length: its group's indent and a half rem more.
 */
function getEventIndent(depth: number): string {
  return `${String(depth * INDENT_REM + 0.5)}rem`;
}

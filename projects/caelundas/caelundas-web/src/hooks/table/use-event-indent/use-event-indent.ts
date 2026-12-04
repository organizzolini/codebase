import { INDENT_REM } from "../../../components/calendar-display/calendar-table/calendar-table.constants";

import type { UseEventIndentResult } from "./use-event-indent.types";

// 🧩 Hook

/**
 * How far in from the left an event's first cell is padded, as a CSS length: its group's indent and a half rem more.
 */
export function useEventIndent(depth: number): UseEventIndentResult {
  // 🪝 Hooks

  // 🏗 Setup
  const indent = `${String(depth * INDENT_REM + 0.5)}rem`;

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { indent };
}

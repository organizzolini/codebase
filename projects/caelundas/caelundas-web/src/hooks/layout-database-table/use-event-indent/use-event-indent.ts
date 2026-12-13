import { useCallback } from "react";

import { INDENT_REM } from "../../../components/layouts/layout-database-table/layout-database-table.constants";

import type { UseEventIndentResult } from "./use-event-indent.types";

// 🧩 Hook

/**
 * Gives how far in an event's first cell is padded, from its group's indent.
 */
export function useEventIndent(): UseEventIndentResult {
  // 🪝 Hooks

  // 🏗 Setup
  // How far in from the left an event's first cell is padded, as a CSS length: its group's indent and a half rem more.
  const getEventIndent = useCallback(
    (depth: number): string => `${String(depth * INDENT_REM + 0.5)}rem`,
    [],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { getEventIndent };
}

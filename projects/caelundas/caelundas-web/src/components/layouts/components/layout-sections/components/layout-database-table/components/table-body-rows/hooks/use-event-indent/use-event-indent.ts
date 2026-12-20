import { useCallback } from "react";

import { INDENT_REM } from "../../../../layout-database-table.constants";

import type { UseEventIndentResult } from "./use-event-indent.types";
import type { CSSProperties } from "react";

// 🧩 Hook

/**
 * Gives how far in an event's first cell is padded, from its group's indent.
 */
export function useEventIndent(): UseEventIndentResult {
  // 🪝 Hooks

  // 🏗 Setup
  // How far in from the left an event's first cell is padded: its group's indent and a half rem more. Later cells are not.
  const getEventIndent = useCallback(
    (index: number, depth: number): CSSProperties | undefined =>
      index === 0
        ? { paddingLeft: `${String(depth * INDENT_REM + 0.5)}rem` }
        : undefined,
    [],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { getEventIndent };
}

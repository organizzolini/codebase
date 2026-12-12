import { useTableGroupRow } from "../../components/table/hooks/use-table-group-row/use-table-group-row";

import { useCalendarColorSchemes } from "./hooks/use-calendar-color-schemes/use-calendar-color-schemes";
import { useCalendarColors } from "./hooks/use-calendar-colors/use-calendar-colors";

import type { UseCalendarColoringsResult } from "./use-calendar-colorings.types";

// 🧩 Hook

/**
 * Gives the calendar colorings functions.
 */
export function useCalendarColorings(): UseCalendarColoringsResult {
  // 🪝 Hooks
  const { createGroupColors } = useTableGroupRow();
  const { colorEvents } = useCalendarColors();
  const { createColorScheme } = useCalendarColorSchemes();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    colorEvents,
    createColorScheme,
    createGroupColors,
  };
}

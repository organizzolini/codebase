import { useTableGroupRow } from "../../../../skyfield/use-table-group-row/use-table-group-row";
import { useCalendarColorSchemes } from "../../../use-calendar-color-schemes/use-calendar-color-schemes";
import { useCalendarColors } from "../../../use-calendar-colors/use-calendar-colors";
import { useEventsCalendar } from "../../use-events-calendar";

import type { UseCalendarColoringsResult } from "./use-calendar-colorings.types";

// 🧩 Hook

/**
 * Gives the calendar colorings functions.
 */
export function useCalendarColorings(): UseCalendarColoringsResult {
  // 🪝 Hooks
  const { createGroupColors } = useTableGroupRow();
  const { colorEvents } = useCalendarColors();
  const { createDatePicker } = useEventsCalendar();
  const { createColorScheme } = useCalendarColorSchemes();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    colorEvents,
    createColorScheme,
    createDatePicker,
    createGroupColors,
  };
}

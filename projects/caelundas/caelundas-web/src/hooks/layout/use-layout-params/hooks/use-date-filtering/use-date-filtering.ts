import { formatCalendarDate } from "../../../../../components/calendar/events-calendar/components/calendar-days/calendar-days.utilities";
import { useLayoutWriter } from "../use-layout-writer/use-layout-writer";

import type { LayoutChange } from "../../use-layout-params.types";
import type { UseDateFilteringResult } from "./use-date-filtering.types";

// 🧩 Hook

/**
 * Writes the day the layout shows, the required date filter, pushing a history entry.
 */
export function useDateFiltering(timeZone: string): UseDateFilteringResult {
  // 🪝 Hooks
  const { write } = useLayoutWriter();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    handleDateChange: (date) => {
      write(toDateChange(date, timeZone));
    },
  };
}

// 🔏 Private Functions

/**
 * The link change for a new day, read in the data's zone; a new day is a new list, so its pages start over.
 */
function toDateChange(date: Date, timeZone: string): LayoutChange {
  return {
    "layout.date": formatCalendarDate(date, timeZone),
    page: undefined,
  };
}

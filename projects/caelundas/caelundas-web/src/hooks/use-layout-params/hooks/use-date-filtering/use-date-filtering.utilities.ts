import { formatCalendarDate } from "../../../../components/calendar/events-calendar/components/calendar-window/calendar-window.utilities";

import type { LayoutChange } from "../../use-layout-params.types";

// 🌎 Public Functions

/**
 * The link change for a new day, read in the data's zone; a new day is a new list, so its pages start over.
 */
export function toDateChange(date: Date, timeZone: string): LayoutChange {
  return {
    "layout.date": formatCalendarDate(date, timeZone),
    page: undefined,
  };
}

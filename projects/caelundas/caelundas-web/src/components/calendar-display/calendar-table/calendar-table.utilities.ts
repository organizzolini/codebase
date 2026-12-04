import { AGENDA_DAY_COUNT } from "../events-calendar/components/calendar-views/calendar-views.constants";
import {
  addCalendarDays,
  formatCalendarDate,
} from "../events-calendar/components/calendar-window/calendar-window.utilities";

import type { CalendarEventRecord } from "../events-calendar/components/calendar-loader/calendar-records.types";
import type { DayRange } from "./calendar-table.types";

// 🌎 Public Functions

/**
 * The day the table lists an event under, and whether it was already under way, or `null` if no day lists it.
 */
export function getDayListing(
  record: CalendarEventRecord,
  range: DayRange,
): null | { day: string; ongoing: boolean } {
  const { from, through, timeZone } = range;
  const startDay = formatCalendarDate(record.start, timeZone);
  // An end is not part of the event, so one ending at midnight does not
  // reach into the day that midnight begins.
  const ongoing =
    startDay < from &&
    formatCalendarDate(new Date(record.end.getTime() - 1), timeZone) >= from;
  const day = ongoing ? from : startDay;

  return day >= from && day < through ? { day, ongoing } : null;
}

/**
 * The range of days from the day it opens on.
 */
export function getDayRange(
  from: string,
  timeZone: string,
  dayCount = AGENDA_DAY_COUNT,
): DayRange {
  return { from, through: addCalendarDays(from, dayCount), timeZone };
}

// 🔏 Private Functions

import type { CalendarEventGroup } from "../../../components/calendar/events-calendar/components/calendar-groups/calendar-groups.types";
import type { CalendarEventRecord } from "../../../components/calendar/events-calendar/components/calendar-loader/calendar-records.types";
import type { AllDayMode } from "../../../components/layouts/week/components/calendar-all-day/calendar-all-day.types";
import type { EventCalendarSegment } from "@codebase/presentation";

// 🏷️ Types

/**
 * What all day gives.
 */
export interface UseAllDayResult {
  /**
   * Names the row's days: `Dec 4` for one day, `W49`.
   */
  formatAllDayLabel: (days: readonly string[]) => string | undefined;
  /**
   * The events that run through each day of the section.
   */
  getAllDayRecords: (
    segments: readonly EventCalendarSegment<CalendarEventRecord>[],
  ) => Map<number, CalendarEventRecord[]>;
  /**
   * How many pills fit the row's width: all, or as many.
   */
  getFittingCount: (
    widths: readonly number[],
    available: number,
    gaps: Readonly<{ gap: number; moreWidth: number }>,
  ) => number;
  /**
   * The state after this one, wrapping from every event back.
   */
  getNextAllDayMode: (mode: AllDayMode) => AllDayMode;
  /**
   * A day's groups as pills in the slim row.
   */
  partitionGroups: (
    groups: readonly CalendarEventGroup[],
    open: ReadonlySet<string>,
  ) => {
    closed: CalendarEventGroup[];
    opened: CalendarEventGroup[];
  };
}

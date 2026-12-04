import type { AllDayMode } from "../../../components/calendar-display/events-calendar/components/calendar-grid/components/calendar-all-day/calendar-all-day.types";
import type { CalendarEventGroup } from "../../../components/calendar-display/events-calendar/components/calendar-groups/calendar-groups.types";
import type { CalendarEventRecord } from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventCalendarSegment } from "@codebase/presentation";

// 🏷️ Types

/**
 * Reads and places the all-day row's events, groups and state.
 */
export interface UseAllDayResult {
  /**
   * The events that run through each day of the section, by the day's start, each once and in order of start.
   */
  getAllDayRecords: (
    segments: readonly EventCalendarSegment<CalendarEventRecord>[],
  ) => Map<number, CalendarEventRecord[]>;
  /**
   * How many chips fit the row's width: all, or as many as leave room for "+N".
   */
  getFittingCount: (
    widths: readonly number[],
    available: number,
    gaps: Readonly<{ gap: number; moreWidth: number }>,
  ) => number;
  /**
   * The state after this one, wrapping from every event back to the slim row.
   */
  getNextAllDayMode: (mode: AllDayMode) => AllDayMode;
  /**
   * A day's groups as chips in the slim row, and as cards opened from it.
   */
  partitionGroups: (
    groups: readonly CalendarEventGroup[],
    open: ReadonlySet<string>,
  ) => {
    closed: CalendarEventGroup[];
    opened: CalendarEventGroup[];
  };
  // TODO: Declare what the hook returns.
}

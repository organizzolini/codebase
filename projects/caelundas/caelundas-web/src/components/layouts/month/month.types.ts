import type { CalendarEventRecord } from "../../calendar-display/events-calendar/components/calendar-loader/calendar-records.types";

// 🏷️ Types

/**
 * A view that shows a day: its day, week or month.
 */
export type DayLevel = "day" | "month" | "week";

/**
 * Asks for the view below a day, with the day as `YYYY-MM-DD`.
 */
export type DayOpener = (view: DayLevel, day: string) => void;

/**
 * The days a month draws, by week, and its own ends.
 */
export interface MonthGrid {
  firstDay: string;
  lastDay: string;
  weeks: string[][];
}

/** The month's events by day, whole week and whole month. */
export interface MonthIndex {
  allMonth: CalendarEventRecord[];
  byDay: Map<string, CalendarEventRecord[]>;
  byWeek: Map<string, CalendarEventRecord[]>;
}

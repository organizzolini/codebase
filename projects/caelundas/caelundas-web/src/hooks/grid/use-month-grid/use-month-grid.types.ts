import type { CalendarEventRecord } from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type {
  MonthGrid,
  MonthIndex,
} from "../../../components/calendar-display/events-calendar/components/calendar-month/calendar-month.types";

// 🏷️ Types

/**
 * Draws a month's weeks and files events under their days.
 */
export interface UseMonthGridResult {
  /** The first date of a weekday in the month, Sunday being 0. */
  getFirstWeekdayDate: (firstDay: string, weekday: number) => string;
  /**
   * The weeks a month draws: from the Sunday on or before its first day to the Saturday on or after its last.
   */
  getMonthGrid: (anchor: Date) => MonthGrid;
  /**
   * Files each event under the days it runs through, setting apart whole-month and whole-week events.
   */
  indexMonthEvents: (
    events: readonly CalendarEventRecord[],
    grid: MonthGrid,
    timeZone: string,
  ) => MonthIndex;
  // TODO: Declare what the hook returns.
}

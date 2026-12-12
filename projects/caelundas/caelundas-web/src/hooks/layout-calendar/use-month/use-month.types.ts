import type {
  MonthGrid,
  MonthIndex,
} from "../../../components/layouts/layout-calendar/components/layout-calendar-month/layout-calendar-month.types";
import type { CalendarEventRecord } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";

// 🏷️ Types

/**
 * What month gives.
 */
export interface UseMonthResult {
  /**
   * The weeks a month draws: from the Sunday on or before.
   */
  getMonthGrid: (anchor: Date) => MonthGrid;
  /**
   * The ISO number of the week a Sunday begins.
   */
  getWeekNumber: (sunday: string) => number;
  /**
   * Files each event under the days it runs through, setting apart.
   */
  indexMonthEvents: (
    events: readonly CalendarEventRecord[],
    grid: MonthGrid,
    timeZone: string,
  ) => MonthIndex;
}

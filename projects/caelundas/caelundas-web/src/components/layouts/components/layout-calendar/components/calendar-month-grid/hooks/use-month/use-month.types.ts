import type { CalendarEventRecord } from "../../../../../../../query-bar/components/query-data/components/data-loader/calendar-records.types";
import type {
  MonthGrid,
  MonthIndex,
} from "../../../layout-calendar-month/layout-calendar-month.types";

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
   * Files each event under the days it runs through, setting apart.
   */
  indexMonthEvents: (
    events: readonly CalendarEventRecord[],
    grid: MonthGrid,
    timeZone: string,
  ) => MonthIndex;
}

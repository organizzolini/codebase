import type { CalendarEventRecord } from "../../../../../../../index-calendar/components/layout-groups-provider/hooks/use-kept-groups/events-api.types";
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

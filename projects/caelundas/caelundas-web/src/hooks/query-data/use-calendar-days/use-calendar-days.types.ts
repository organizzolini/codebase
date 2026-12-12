import type { LayoutDaysOptions } from "../../../components/querying/query-bar/components/query-data/components/data-days/calendar-days.types";
import type { LayoutName } from "../../layouts/use-layout-parameters/layout-names.types";

// 🏷️ Types

/**
 * What calendar days gives.
 */
export interface UseCalendarDaysResult {
  /**
   * Writes the zone's calendar day for an instant as `YYYY-MM-DD`.
   */
  formatCalendarDate: (date: Date, timeZone: string) => string;
  /**
   * The first and last day, as `YYYY-MM-DD`, a range layout shows.
   */
  getRangeDates: (
    anchor: Date,
    lastDay?: string,
  ) => { first: string; last: string };
  /**
   * The instant a `YYYY-MM-DD` day begins in a zone.
   */
  getZonedMidnight: (day: string, timeZone: string) => Date;
  /**
   * Whether a day, as `YYYY-MM-DD`, is among those a layout shows.
   */
  isDayShown: (
    day: string,
    shown: Readonly<{
      anchor: Date;
      layout: LayoutName;
      options?: LayoutDaysOptions;
    }>,
  ) => boolean;
  /**
   * Whether a span of days, as `YYYY-MM-DD`, is one whole calendar.
   */
  isWholeMonth: (first: string, last: string) => boolean;
  /**
   * The span a step lands on: the next or previous month.
   */
  shiftDayRange: (
    range: Readonly<{ first: string; last: string }>,
    direction: -1 | 1,
  ) => { first: string; last: string };
  /**
   * The span that holds today: the month.
   */
  toTodayRange: (
    range: Readonly<{ first: string; last: string }>,
    today: string,
  ) => { first: string; last: string };
}

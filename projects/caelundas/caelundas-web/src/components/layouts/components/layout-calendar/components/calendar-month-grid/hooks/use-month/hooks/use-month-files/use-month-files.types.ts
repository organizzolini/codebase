import type { CalendarEventRecord } from "../../../../../../../../../index-calendar/components/layout-groups-provider/hooks/use-kept-groups/events-api.types";
import type { MonthIndex } from "../../../../../layout-calendar-month/layout-calendar-month.types";

// 🏷️ Types

/**
 * What month files gives.
 */
export interface UseMonthFilesResult {
  /**
   * The days within another span, as `YYYY-MM-DD`; a span outside it is.
   */
  clampDays: (
    days: Readonly<{ from: string; through: string }>,
    within: Readonly<{ from: string; through: string }>,
  ) => { from: string; through: string };
  /**
   * Files an event week by week: under the week when it fills.
   */
  fileByWeek: (
    index: Pick<MonthIndex, "byDay" | "byWeek">,
    event: CalendarEventRecord,
    span: Readonly<{
      days: Readonly<{ from: string; through: string }>;
      weeks: readonly (readonly string[])[];
    }>,
  ) => void;
  /**
   * The first and last day an event runs through; an end at.
   */
  getEventDays: (
    event: CalendarEventRecord,
    timeZone: string,
  ) => { from: string; through: string };
}

import type { CalendarEventRecord } from "../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { MonthIndex } from "../../../../../components/calendar-display/events-calendar/components/calendar-month/calendar-month.types";

// 🏷️ Types

/**
 * Files an event under the days and weeks it runs through.
 */
export interface UseMonthFilingResult {
  /**
   * The days within another span, as `YYYY-MM-DD`; a span outside it is none.
   */
  clampDays: (
    days: Readonly<{ from: string; through: string }>,
    within: Readonly<{ from: string; through: string }>,
  ) => { from: string; through: string };
  /**
   * Files an event week by week: under the week when it fills it, else under its days.
   */
  fileByWeek: (
    index: Pick<MonthIndex, "byDay" | "byWeek">,
    event: CalendarEventRecord,
    span: Readonly<{
      days: Readonly<{ from: string; through: string }>;
      weeks: readonly (readonly string[])[];
    }>,
  ) => void;
  // TODO: Declare what the hook returns.
}

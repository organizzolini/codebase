import type { CalendarEventRecord } from "../../calendar-page/events-calendar/components/calendar-loader/calendar-records.types";

// 🏷️ Types

/**
 * Whether it is the month, and each block's long event.
 */
export interface CalendarEventsContext {
  isMonth: boolean;
  origins: ReadonlyMap<string, CalendarEventRecord>;
}

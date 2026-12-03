import type { CalendarEventRecord } from "../../calendar-display/events-calendar/components/calendar-loader/calendar-records.types";

// 🏷️ Types

/**
 * What the week draws its events under: whether it is the month, and each block's long event.
 */
export interface CalendarEventsContext {
  isMonth: boolean;
  origins: ReadonlyMap<string, CalendarEventRecord>;
}

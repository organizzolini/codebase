import type { CalendarEventRecord } from "../../../../querying/query-bar/components/query-data/components/data-loader/calendar-records.types";

// 🏷️ Types

/**
 * Whether it is the month, and each block's long event.
 */
export interface CalendarEventsContext {
  isMonth: boolean;
  origins: ReadonlyMap<string, CalendarEventRecord>;
}

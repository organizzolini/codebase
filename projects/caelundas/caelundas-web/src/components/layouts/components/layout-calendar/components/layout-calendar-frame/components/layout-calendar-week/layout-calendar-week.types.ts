import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";

// 🏷️ Types

/**
 * Whether it is the month, and each block's long event.
 */
export interface CalendarEventsContext {
  isMonth: boolean;
  origins: ReadonlyMap<string, CalendarEventRecord>;
}

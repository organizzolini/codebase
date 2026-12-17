import type { CalendarEventRecord } from "../../../../../layout-groups-provider/hooks/use-event-pages/hooks/use-page-readers/events-api.types";

// 🏷️ Types

/**
 * Whether it is the month, and each block's long event.
 */
export interface CalendarEventsContext {
  isMonth: boolean;
  origins: ReadonlyMap<string, CalendarEventRecord>;
}

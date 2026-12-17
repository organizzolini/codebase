import type { CalendarEventRecord } from "../../../../../../../layout-groups-provider/hooks/use-event-pages/hooks/use-page-readers/events-api.types";

// 🏷️ Types

/**
 * The events running through a whole week, and how their read went.
 */
export interface UseSpanningEventsResult {
  /** Why the last read failed; none once one answers. */
  error: Error | null;
  /** The events last read, kept while a changed query reads again. */
  events: readonly CalendarEventRecord[];
  /** Reads again after a failure. */
  retry: () => void;
}

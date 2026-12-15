import type { CalendarEventRecord } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";

// 🏷️ Types

/**
 * The events that run through a whole week, and how their read went.
 */
export interface UseSpanningEventsResult {
  /** Why the last read failed; none once one answers. */
  error: Error | null;
  /** The events last read, kept while a changed query reads again. */
  events: readonly CalendarEventRecord[];
  /** Reads again after a failure. */
  retry: () => void;
}

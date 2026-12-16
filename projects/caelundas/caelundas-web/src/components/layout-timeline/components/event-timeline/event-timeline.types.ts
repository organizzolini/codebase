import type { CalendarEventRecord } from "../../../../hooks/use-event-pages/hooks/use-page-readers/events-api.types";

// 🏷️ Types

/**
 * A timeline bar: one event, or a cluster of them.
 */
export interface TimelineBar {
  /**
   * The English name of each record, in order, which a cluster previews.
   */
  names: string[];
  records: CalendarEventRecord[];
}

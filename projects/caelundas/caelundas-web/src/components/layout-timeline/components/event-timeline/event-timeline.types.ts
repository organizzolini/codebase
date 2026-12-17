import type { CalendarEventRecord } from "../../../layout-groups-provider/hooks/use-group-levels/events-api.types";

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

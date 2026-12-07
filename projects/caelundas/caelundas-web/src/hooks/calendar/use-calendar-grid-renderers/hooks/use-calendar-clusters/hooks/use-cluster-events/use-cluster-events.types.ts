import type { CalendarEventRecord } from "../../../../../../../components/calendar/events-calendar/components/calendar-loader/calendar-records.types";
import type {
  ClusteredEvents,
  ClusterOptions,
} from "../../calendar-clusters.types";

// 🏷️ Types

/**
 * How events merge into clusters.
 */
export interface UseClusterEventsResult {
  /**
   * Merges one group's close events in a day into a counted stand-in.
   */
  clusterEvents: (
    events: readonly CalendarEventRecord[],
    options: ClusterOptions,
  ) => ClusteredEvents;
}

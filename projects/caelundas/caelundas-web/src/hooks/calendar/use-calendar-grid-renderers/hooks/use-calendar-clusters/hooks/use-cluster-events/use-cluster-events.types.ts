import type { CalendarEventRecord } from "../../../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type {
  ClusteredEvents,
  ClusterOptions,
} from "../../calendar-clusters.types";

// 🏷️ Types

/**
 * Gathers events on a day into clusters and stand-ins.
 */
export interface UseClusterEventsResult {
  /**
   * Merges one group's events that start close together in a day into.
   */
  clusterEvents: (
    events: readonly CalendarEventRecord[],
    options: ClusterOptions,
  ) => ClusteredEvents;
  // TODO: Declare what the hook returns.
}

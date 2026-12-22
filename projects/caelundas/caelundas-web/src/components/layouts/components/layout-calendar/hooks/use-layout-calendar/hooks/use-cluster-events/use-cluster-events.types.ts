import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";
import type {
  ClusteredEvents,
  ClusterOptions,
} from "../use-layout-calendar-clusters/calendar-clusters.types";

// 🏷️ Types

/**
 * How events merge into clusters.
 */
export interface UseClusterEventsResult {
  /**
   * Merges one group's events in a crowded stretch into a counted stand-in.
   */
  clusterEvents: (
    events: readonly CalendarEventRecord[],
    options: ClusterOptions,
  ) => ClusteredEvents;
}

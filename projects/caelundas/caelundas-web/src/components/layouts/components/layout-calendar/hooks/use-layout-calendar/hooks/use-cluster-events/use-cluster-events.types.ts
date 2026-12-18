import type { CalendarEventRecord } from "../../../../../../../index-calendar/components/layout-groups-provider/hooks/use-kept-groups/events-api.types";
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
   * Merges one group's close events in a day into a counted stand-in.
   */
  clusterEvents: (
    events: readonly CalendarEventRecord[],
    options: ClusterOptions,
  ) => ClusteredEvents;
}

import type {
  ClusteredEvents,
  ClusterOptions,
} from "../../components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-layout-calendar-clusters/calendar-clusters.types";
import type { CalendarEventRecord } from "../../components/query-bar/components/query-data/components/data-loader/calendar-records.types";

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

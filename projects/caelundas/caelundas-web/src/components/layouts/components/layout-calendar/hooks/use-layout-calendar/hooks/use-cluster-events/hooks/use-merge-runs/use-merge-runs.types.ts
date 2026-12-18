import type { CalendarEventRecord } from "../../../../../../../../../index-calendar/components/layout-groups-provider/hooks/use-kept-groups/events-api.types";
import type { CalendarGroupReference } from "../../../../../../../event-row/components/tag-pills/hooks/use-pill/calendar-groups.types";
import type { ClusterOptions } from "../../../use-layout-calendar-clusters/calendar-clusters.types";

// 🏷️ Types

/**
 * The groups of the stand-ins, and the events behind each, by id.
 */
export interface MergeTally {
  groups: Map<string, CalendarGroupReference>;
  members: Map<string, readonly CalendarEventRecord[]>;
}

/**
 * What merge runs gives.
 */
export interface UseMergeRunsResult {
  /**
   * Stands one in for every cluster of more than one event, leaving.
   */
  mergeRuns: (
    clusters: readonly {
      cluster: CalendarEventRecord[];
      group: CalendarGroupReference;
    }[],
    options: ClusterOptions,
  ) => MergeTally & { merged: CalendarEventRecord[] };
}

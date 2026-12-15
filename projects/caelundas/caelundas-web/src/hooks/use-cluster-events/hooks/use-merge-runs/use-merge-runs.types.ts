import type { ClusterOptions } from "../../../../components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-layout-calendar-clusters/calendar-clusters.types";
import type { CalendarGroupReference } from "../../../../components/query-bar/components/query-data/components/data-groups/calendar-groups.types";
import type { CalendarEventRecord } from "../../../../components/query-bar/components/query-data/components/data-loader/calendar-records.types";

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

import type { CalendarGroupReference } from "../../../../../../../components/querying/query-bar/components/query-data/components/data-groups/calendar-groups.types";
import type { CalendarEventRecord } from "../../../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { ClusterOptions } from "../../../../calendar-clusters.types";

// 🏷️ Types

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
  ) => {
    groups: Map<string, CalendarGroupReference>;
    members: Map<string, readonly CalendarEventRecord[]>;
    merged: CalendarEventRecord[];
  };
}

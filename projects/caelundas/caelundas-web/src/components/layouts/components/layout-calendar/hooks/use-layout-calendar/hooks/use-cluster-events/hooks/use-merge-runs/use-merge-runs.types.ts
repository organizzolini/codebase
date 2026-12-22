import type { CalendarEventRecord } from "../../../../../../../../../calendar-frame/events-api.types";
import type { CalendarGroupReference } from "../../../../../../../../hooks/use-pill/calendar-groups.types";
import type { ClusterOptions } from "../../../use-layout-calendar-clusters/calendar-clusters.types";

// 🏷️ Types

/**
 * One group's events in a stretch.
 */
export interface GroupCluster {
  cluster: CalendarEventRecord[];
  group: CalendarGroupReference;
}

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
   * Stands one in for every group with more than one event in a stretch.
   */
  mergeRuns: (
    stretches: readonly ReadonlySet<CalendarEventRecord>[],
    options: ClusterOptions,
  ) => MergeTally & { merged: CalendarEventRecord[] };
}

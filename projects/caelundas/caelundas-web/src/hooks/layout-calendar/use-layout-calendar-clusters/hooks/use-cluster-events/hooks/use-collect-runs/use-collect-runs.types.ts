import type { CalendarGroupReference } from "../../../../../../../components/querying/query-bar/components/query-data/components/data-groups/calendar-groups.types";
import type { CalendarEventRecord } from "../../../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { ClusterOptions } from "../../../../calendar-clusters.types";

// 🏷️ Types

/**
 * What collect runs needs.
 */
export interface UseCollectRunsProperties {
  /**
   * Writes a date as the day it falls on in a time zone.
   */
  formatDate: (date: Date, timeZone: string) => string;
}

/**
 * What collect runs gives.
 */
export interface UseCollectRunsResult {
  /**
   * Sorts the events into the runs of one group and day, apart.
   */
  collectRuns: (
    events: readonly CalendarEventRecord[],
    context: Readonly<{
      groupsOf: ReadonlyMap<CalendarEventRecord, CalendarGroupReference>;
      options: ClusterOptions;
    }>,
  ) => {
    kept: CalendarEventRecord[];
    runs: Map<
      string,
      { events: CalendarEventRecord[]; group: CalendarGroupReference }
    >;
  };
}

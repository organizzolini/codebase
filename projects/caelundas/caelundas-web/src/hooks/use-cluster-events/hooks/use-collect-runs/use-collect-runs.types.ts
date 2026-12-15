import type { ClusterOptions } from "../../../../components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-layout-calendar-clusters/calendar-clusters.types";
import type { CalendarGroupReference } from "../../../../components/query-bar/components/query-data/components/data-groups/calendar-groups.types";
import type { CalendarEventRecord } from "../../../../components/query-bar/components/query-data/components/data-loader/calendar-records.types";

// 🏷️ Types

/**
 * The events run together in each group and day, by their key.
 */
export type Runs = Map<
  string,
  { events: CalendarEventRecord[]; group: CalendarGroupReference }
>;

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
   * Sorts the events into the runs of each group and day, apart.
   */
  collectRuns: (
    events: readonly CalendarEventRecord[],
    context: Readonly<{
      groupsOf: ReadonlyMap<
        CalendarEventRecord,
        readonly CalendarGroupReference[]
      >;
      options: ClusterOptions;
    }>,
  ) => { kept: CalendarEventRecord[]; runs: Runs };
}

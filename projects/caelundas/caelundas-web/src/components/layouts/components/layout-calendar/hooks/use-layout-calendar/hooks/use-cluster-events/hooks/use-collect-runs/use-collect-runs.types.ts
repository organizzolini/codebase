import type { CalendarEventRecord } from "../../../../../../../../../index-calendar/components/layout-groups-provider/hooks/use-kept-groups/events-api.types";
import type { CalendarGroupReference } from "../../../../../../../event-row/components/tag-pills/hooks/use-pill/calendar-groups.types";
import type { ClusterOptions } from "../../../use-layout-calendar-clusters/calendar-clusters.types";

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

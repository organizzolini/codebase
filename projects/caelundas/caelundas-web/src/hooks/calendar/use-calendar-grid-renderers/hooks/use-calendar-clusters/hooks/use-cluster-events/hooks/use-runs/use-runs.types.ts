import type { CalendarGroupReference } from "../../../../../../../../../components/calendar-display/events-calendar/components/calendar-groups/calendar-groups.types";
import type { CalendarEventRecord } from "../../../../../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { ClusterOptions } from "../../../../calendar-clusters.types";

// 🏷️ Types

/**
 * Holds collectRuns.
 */
export interface UseRunsResult {
  /**
   * Sorts the events into the runs of one group and day, apart from those that stay as they are.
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
  // TODO: Declare what the hook returns.
}

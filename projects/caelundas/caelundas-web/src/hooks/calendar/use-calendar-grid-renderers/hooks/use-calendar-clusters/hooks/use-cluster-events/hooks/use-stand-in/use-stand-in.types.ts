import type { CalendarGroupReference } from "../../../../../../../../../components/calendar-display/events-calendar/components/calendar-groups/calendar-groups.types";
import type { CalendarEventRecord } from "../../../../../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";

// 🏷️ Types

/**
 * Holds splitRuns, createStandIn.
 */
export interface UseStandInResult {
  /**
   * Stands one cluster in for its events: one block from the earliest start to the latest end, named for their group and count.
   */
  createStandIn: (
    cluster: readonly CalendarEventRecord[],
    group: CalendarGroupReference,
    color: string | undefined,
  ) => CalendarEventRecord;
  /**
   * Splits one group's events into regions of time: an event joins a region it overlaps or starts within the gap of its first event.
   */
  splitRuns: (
    events: readonly CalendarEventRecord[],
    gapMilliseconds: number,
  ) => CalendarEventRecord[][];
  // TODO: Declare what the hook returns.
}

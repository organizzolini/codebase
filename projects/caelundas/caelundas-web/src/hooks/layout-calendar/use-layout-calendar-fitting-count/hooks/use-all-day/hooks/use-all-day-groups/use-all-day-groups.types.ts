import type { CalendarEventGroup } from "../../../../../../../components/querying/query-bar/components/query-data/components/data-groups/calendar-groups.types";
import type { CalendarEventRecord } from "../../../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { EventCalendarSegment } from "@codebase/presentation";

// 🏷️ Types

/**
 * What all day groups gives.
 */
export interface UseAllDayGroupsResult {
  /**
   * The events that run through each day of the section, by the.
   */
  getAllDayRecords: (
    segments: readonly EventCalendarSegment<CalendarEventRecord>[],
  ) => Map<number, CalendarEventRecord[]>;
  /**
   * A day's groups as pills in the slim row, and as cards.
   */
  partitionGroups: (
    groups: readonly CalendarEventGroup[],
    open: ReadonlySet<string>,
  ) => {
    closed: CalendarEventGroup[];
    opened: CalendarEventGroup[];
  };
}

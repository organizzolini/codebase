import type { EventGroupNode } from "../../../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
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
    groups: readonly EventGroupNode[],
    open: ReadonlySet<string>,
    place: string,
  ) => {
    closed: EventGroupNode[];
    opened: EventGroupNode[];
  };
}

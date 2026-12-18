import type { CalendarEventRecord } from "../../../../../../../../../index-calendar/components/layout-groups-provider/hooks/use-kept-groups/events-api.types";
import type { EventGroupNode } from "../../../../../../../../../query-bar/components/group-strip/hooks/use-group-query/event-groups.types";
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

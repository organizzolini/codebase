import type {
  PendingGroup,
  RowLayout,
  TimelineBar,
} from "../../../components/calendar-display/calendar-timeline/calendar-timeline.types";
import type { CalendarEventRecord } from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventGroupNode } from "../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { GanttEvent } from "@codebase/presentation";

// 🏷️ Types

/**
 * Lays timeline group rows out: the rows of a group, its events' bars, and the groups still to place.
 */
export interface UseRowLayoutResult {
  /**
   * Finds or adds one group's path rows under its parent, noting the group's events; a row with nothing nested stays a plain row.
   */
  placeGroupRows: (
    group: PendingGroup,
    layout: RowLayout,
  ) => PendingGroup["parent"];
  /**
   * One event drawn in one row: read-only, colored as the data colors it, and carrying its record for the bar to render.
   */
  toGanttEvent: (
    record: CalendarEventRecord,
    rowId: string,
  ) => GanttEvent<TimelineBar>;
  /**
   * The bars of a leaf group's events, on a row of their own beneath the group's.
   */
  toLeafBars: (
    row: PendingGroup["parent"],
    events: readonly CalendarEventRecord[],
  ) => GanttEvent<TimelineBar>[];
  /**
   * The groups still to lay out under a row, the last first, so the stack pops them in order.
   */
  toPending: (
    nodes: readonly EventGroupNode[],
    parent: PendingGroup["parent"],
  ) => PendingGroup[];
  // TODO: Declare what the hook returns.
}

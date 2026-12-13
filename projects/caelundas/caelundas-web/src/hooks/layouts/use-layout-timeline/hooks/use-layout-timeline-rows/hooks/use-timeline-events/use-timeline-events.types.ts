import type { TimelineBar } from "../../../../../../../components/events/event-timeline/event-timeline.types";
import type {
  PendingGroup,
  RowLayout,
} from "../../../../../../../components/layouts/layout-timeline/layout-timeline.types";
import type { EventGroupNode } from "../../../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { CalendarEventRecord } from "../../../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { EventLabel } from "../../../../../../events/use-event-label/use-event-label.types";
import type { GanttEvent } from "@codebase/presentation";

// 🏷️ Types

/**
 * What timeline events gives.
 */
export interface UseTimelineEventsResult {
  /**
   * Adds the row a leaf group's events are drawn on.
   */
  addEventsRow: (row: PendingGroup["parent"]) => { id: string };
  /**
   * Adds the group's own row under its parent.
   */
  placeGroupRow: (
    group: PendingGroup,
    layout: RowLayout,
  ) => PendingGroup["parent"];
  /**
   * One event drawn in one row, read-only.
   */
  toGanttEvent: (
    record: CalendarEventRecord,
    rowId: string,
    label: EventLabel,
  ) => GanttEvent<TimelineBar>;
  /**
   * The groups still to lay out under a row.
   */
  toPending: (
    nodes: readonly EventGroupNode[],
    parent: PendingGroup["parent"],
  ) => PendingGroup[];
}

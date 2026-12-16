import type { TimelineBar } from "../../../../../../../components/events/event-timeline/event-timeline.types";
import type {
  PendingGroup,
  RowLayout,
} from "../../../../../../../components/layouts/layout-timeline/layout-timeline.types";
import type { LoadedGroup } from "../../../../../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";
import type { CalendarEventRecord } from "../../../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { EventLabel } from "../../../../../../events/use-event-label/use-event-label.types";
import type { GanttEvent } from "@codebase/presentation";

// 🏷️ Types

/**
 * What gantt events gives.
 */
export interface UseGanttEventsResult {
  /**
   * Adds the group's own row under its parent, and gives the row its nested row's id.
   */
  placeGroupRow: (
    group: PendingGroup,
    layout: RowLayout,
  ) => { nestedId: string; row: PendingGroup["parent"] };
  /**
   * The events an open leaf group has read.
   */
  readLeafEvents: (
    group: LoadedGroup,
    expanded: ReadonlySet<string>,
  ) => readonly CalendarEventRecord[];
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
    groups: readonly LoadedGroup[],
    parent: PendingGroup["parent"],
  ) => PendingGroup[];
}

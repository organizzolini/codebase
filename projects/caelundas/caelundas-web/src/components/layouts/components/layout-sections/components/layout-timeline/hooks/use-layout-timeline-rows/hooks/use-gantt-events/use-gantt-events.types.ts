import type {
  CalendarEventRecord,
  LoadedGroup,
} from "../../../../../../../../../calendar-frame/events-api.types";
import type { PendingContents } from "../../../../../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/use-group-levels.types";
import type { TimelineBar } from "../../../../components/event-timeline/event-timeline.types";
import type {
  PendingGroup,
  RowLayout,
} from "../../../../layout-timeline.types";
import type { EventLabel } from "../../../use-event-label/use-event-label.types";
import type { GanttEvent } from "@codebase/presentation";

// 🏷️ Types

/**
 * What gantt events gives.
 */
export interface UseGanttEventsResult {
  /**
   * Adds the group's own row under its parent, with its placeholder rows or its blank nested row.
   */
  placeGroupRow: (
    group: PendingGroup,
    layout: RowLayout,
    waiting: null | PendingContents,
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

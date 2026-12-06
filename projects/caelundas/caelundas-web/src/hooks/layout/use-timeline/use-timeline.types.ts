import type {
  CalendarEventRecord,
  GroupOrder,
} from "../../../components/calendar/events-calendar/components/calendar-loader/calendar-records.types";
import type { TimelineRows } from "../../../components/layouts/timeline/timeline.types";
import type {
  EventGroupField,
  EventGrouping,
} from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { GanttColumn } from "@codebase/presentation";

// 🏷️ Types

/**
 * What lays out the rows besides the events and grouping.
 */
export interface TimelineRowsOptions {
  /**
   * The grouping's fields.
   */
  fields: readonly EventGroupField[];
  /**
   * The order the API gave the groups; as built when absent.
   */
  groupOrder?: null | readonly GroupOrder[] | undefined;
  /**
   * Colors by tag id; absent when colors are off.
   */
  tagColors?: ReadonlyMap<string, string> | undefined;
}

/**
 * What the timeline draws: rows, count column and visible-rows watch.
 */
export interface UseTimelineResult {
  /**
   * The tree panel's extra column of event counts.
   */
  toCountColumns: (counts: ReadonlyMap<string, number>) => GanttColumn[];
  /**
   * Lays events out as Gantt rows by a grouping.
   */
  toTimelineRows: (
    events: readonly CalendarEventRecord[],
    grouping: EventGrouping,
    options: Readonly<TimelineRowsOptions>,
  ) => TimelineRows;
  /**
   * Reports visible rows until the returned cleanup runs.
   */
  watchVisibleRows: (
    container: HTMLElement,
    onChange: (visible: null | ReadonlySet<string>) => void,
  ) => () => void;
}

import type { TimelineRows } from "../../../../../../../components/layouts/layout-timeline/layout-timeline.types";
import type { EventGroupField } from "../../../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type {
  CalendarEventRecord,
  GroupOrder,
} from "../../../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { EventGroupLevelInput } from "../../../../../../../graphql/generated/operations";
import type { GanttColumn } from "@codebase/presentation";

// 🏷️ Types

/**
 * What lays out the rows besides the events and grouping.
 */
export interface TimelineRowsOptions {
  /**
   * The fields the grouping's levels name.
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
    grouping: readonly EventGroupLevelInput[],
    options: Readonly<TimelineRowsOptions>,
  ) => TimelineRows;
}

import type { TimelineRows } from "../../../../../components/layouts/layout-timeline/layout-timeline.types";
import type { LoadedGroup } from "../../../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";
import type { CalendarEventRecord } from "../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { EventGroupLevelInput } from "../../../../../graphql/generated/operations";
import type { GanttColumn } from "@codebase/presentation";

// 🏷️ Types

/**
 * What to lay out, and how rows color it: the events of an ungrouped timeline, or the groups a grouped one has read.
 */
export interface UseLayoutTimelineRowsOptions {
  /**
   * Colors an event as the loaded ones are, for the events of the groups; they stay uncolored when absent.
   */
  colorOf?: ((event: CalendarEventRecord) => null | string) | undefined;
  events: readonly CalendarEventRecord[];
  /**
   * The ids of the open groups: only an open leaf's events are drawn.
   */
  expanded: ReadonlySet<string>;
  /**
   * The colors of the groups by tag id; absent when colors are off.
   */
  groupColors?: ReadonlyMap<string, string> | undefined;
  grouping: readonly EventGroupLevelInput[];
  /**
   * The top level with the levels loaded beneath it; null until it loads.
   */
  groups: null | readonly LoadedGroup[];
}

/**
 * The timeline's rows and bars, and its count column.
 */
export interface UseLayoutTimelineRowsResult {
  /**
   * The tree panel's extra column of event counts.
   */
  columns: GanttColumn[];
  rows: TimelineRows;
}

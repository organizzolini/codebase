import type { TimelineRows } from "../../../../../../../components/layouts/layout-timeline/layout-timeline.types";
import type { LoadedGroup } from "../../../../../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";
import type { CalendarEventRecord } from "../../../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { GanttColumn } from "@codebase/presentation";

// 🏷️ Types

/**
 * What the timeline lays out: the events of an ungrouped one, or the groups a grouped one has read so far.
 */
export interface TimelineLoaded {
  events: readonly CalendarEventRecord[];
  /**
   * The ids of the open groups: only an open leaf's events are drawn.
   */
  expanded: ReadonlySet<string>;
  /**
   * The top level with the levels loaded beneath it; null until it loads.
   */
  groups: null | readonly LoadedGroup[];
  isGrouped: boolean;
}

/**
 * What colors the rows and bars besides what is laid out.
 */
export interface TimelineRowsOptions {
  /**
   * Colors an event as the loaded ones are, for the events of the groups; they stay uncolored when absent.
   */
  colorOf?: ((event: CalendarEventRecord) => null | string) | undefined;
  /**
   * Colors by tag id; absent when colors are off.
   */
  tagColors?: ReadonlyMap<string, string> | undefined;
}

/**
 * What the timeline draws: rows and count column.
 */
export interface UseTimelineResult {
  /**
   * The tree panel's extra column of event counts.
   */
  toCountColumns: (counts: ReadonlyMap<string, number>) => GanttColumn[];
  /**
   * Lays the events of an ungrouped timeline, or the groups a grouped one has read, out as Gantt rows.
   */
  toTimelineRows: (
    loaded: Readonly<TimelineLoaded>,
    options: Readonly<TimelineRowsOptions>,
  ) => TimelineRows;
}

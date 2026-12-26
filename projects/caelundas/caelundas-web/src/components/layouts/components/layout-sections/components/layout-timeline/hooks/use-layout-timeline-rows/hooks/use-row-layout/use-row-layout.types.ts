import type {
  CalendarEventRecord,
  LoadedGroup,
} from "../../../../../../../../../calendar-frame/events-api.types";
import type { TimelineRows } from "../../../../layout-timeline.types";
import type { GanttColumn } from "@codebase/presentation";

// 🏷️ Types

/**
 * What the timeline lays out: events, or the groups read so far.
 */
export interface TimelineLoaded {
  events: readonly CalendarEventRecord[];
  /**
   * The ids of the open groups: only an open leaf's events are drawn.
   */
  expanded: ReadonlySet<string>;
  /**
   * The parents whose last read failed, which show no placeholders.
   */
  failed: ReadonlySet<string>;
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
   * Colors by attribute id; absent when colors are off.
   */
  attributeColors?: ReadonlyMap<string, string> | undefined;
  /**
   * Colors an event as the loaded ones are, for the events of the groups; they stay uncolored when absent.
   */
  colorOf?: ((event: CalendarEventRecord) => null | string) | undefined;
}

/**
 * What row layout gives: rows, bars and the count column.
 */
export interface UseRowLayoutResult {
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

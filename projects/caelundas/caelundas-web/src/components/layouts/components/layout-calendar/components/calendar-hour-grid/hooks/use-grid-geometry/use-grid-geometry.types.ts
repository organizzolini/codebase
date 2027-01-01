import type { EventGroupNode } from "../../../../../../../query-bar/hooks/use-group-query/event-groups.types";
import type { GridSpan, HourDay } from "../../calendar-hour-grid.types";

// 🏷️ Types

/**
 * Where every cell of every row is drawn.
 */
export interface GridGeometry {
  /**
   * Each column, in the order of the days' own.
   */
  columns: readonly GridSpan[];
  days: readonly GridSpan[];
  /**
   * The cells of each grouping facet's row, outermost first.
   */
  headings: readonly (readonly HeadingSpan[])[];
  /**
   * Each week's seven days as one.
   */
  weeks: readonly GridSpan[];
  width: number;
}

/**
 * A group's cell over its columns, empty over a groupless day.
 */
export interface HeadingSpan extends GridSpan {
  group: EventGroupNode | undefined;
  /**
   * Whether its day ends with it.
   */
  isLast: boolean;
}

/**
 * The days and the least width of each.
 */
export interface UseGridGeometryProperties {
  days: readonly HourDay[];
  dayWidth: number;
  /**
   * How many facets divide each day.
   */
  levels: number;
}

/**
 * What grid geometry gives.
 */
export interface UseGridGeometryResult {
  geometry: GridGeometry;
}

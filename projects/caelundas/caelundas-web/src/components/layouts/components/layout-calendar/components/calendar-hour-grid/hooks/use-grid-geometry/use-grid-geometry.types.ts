import type { GridGeometry, HourDay } from "../../calendar-hour-grid.types";

// 🏷️ Types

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

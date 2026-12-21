import type { MetricNode } from "../../../../../../../calendar-frame/events-api.types";

// 🏷️ Types

/**
 * The groups the layout shows now, in order.
 */
export interface UseMetricGroupRowsResult {
  /**
   * Each open group's subgroups in its place, the others as themselves.
   */
  rows: readonly MetricNode[];
}

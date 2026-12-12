import type {
  MetricGroup,
  MetricNode,
} from "../../../../../components/layouts/layout-database-metrics/layout-database-metrics.types";

// 🏷️ Types

/**
 * What the metric groups shape readers give.
 */
export interface UseMetricGroupsShapeResult {
  /**
   * The groups the tree shows with some open: each open group.
   */
  flattenMetricGroups: (
    groups: readonly MetricGroup[],
    expanded: ReadonlySet<string>,
  ) => MetricNode[];
}

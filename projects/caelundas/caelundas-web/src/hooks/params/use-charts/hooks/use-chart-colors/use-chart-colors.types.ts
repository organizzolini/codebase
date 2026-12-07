import type { MetricGroup } from "../../../../../components/layouts/metrics/metrics.types";

// 🏷️ Types

/**
 * What chart colors gives.
 */
export interface UseChartColorsResult {
  /**
   * Colors every group by its id: a tag's own color.
   */
  colorMetricGroups: (
    groups: readonly MetricGroup[],
    tagColors: ReadonlyMap<string, string> | undefined,
  ) => ReadonlyMap<string, string> | undefined;
}

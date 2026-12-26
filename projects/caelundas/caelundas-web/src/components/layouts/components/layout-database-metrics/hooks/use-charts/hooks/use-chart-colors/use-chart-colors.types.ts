import type { MetricGroup } from "../../../../../../../calendar-frame/events-api.types";

// 🏷️ Types

/**
 * What chart colors gives.
 */
export interface UseChartColorsResult {
  /**
   * Colors every group by its id: an attribute's own color.
   */
  colorMetricGroups: (
    groups: readonly MetricGroup[],
    attributeColors: ReadonlyMap<string, string> | undefined,
  ) => ReadonlyMap<string, string> | undefined;
}

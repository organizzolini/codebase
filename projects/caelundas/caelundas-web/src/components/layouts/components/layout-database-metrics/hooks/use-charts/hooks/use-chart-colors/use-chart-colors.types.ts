import type { MetricGroup } from "../../../../../../../layout-groups-provider/hooks/use-group-levels/events-api.types";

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

import type { UseLayoutOpenResult } from "../../../../layouts/use-layout-group-expansion/hooks/use-layout-open/use-layout-open.types";
import type { GroupLevelsQuery } from "../../../../query-data/use-group-levels/use-group-levels.types";
import type {
  UseLayoutMetricsOptions,
  UseLayoutMetricsResult,
} from "../../use-layout-metrics.types";

// 🏷️ Types

/**
 * The layout's properties, with the metrics it reads.
 */
export type UseMetricReadOptions = UseLayoutMetricsOptions;

/**
 * What a metric layout reads its groups by.
 */
export interface UseMetricReadResult {
  /**
   * The open groups, shared with the other layouts.
   */
  open: UseLayoutOpenResult;
  /**
   * What the groups are read by.
   */
  query: GroupLevelsQuery;
  /**
   * The whole set's totals and where the read stands.
   */
  read: UseLayoutMetricsResult;
}

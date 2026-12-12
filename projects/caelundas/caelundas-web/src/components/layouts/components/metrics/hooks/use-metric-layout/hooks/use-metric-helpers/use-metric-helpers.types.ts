import type { UseTableResult } from "../../../../../table/hooks/use-table/use-table.types";
import type { UseMetricTreeResult } from "../use-metric-tree/use-metric-tree.types";

// 🏷️ Types

/**
 * What metric helpers gives.
 */
export interface UseMetricHelpersResult {
  /**
   * The createTableNavigation of useTable.
   */
  createTableNavigation: UseTableResult["createTableNavigation"];
  /**
   * The getSortMetric of useMetricTree.
   */
  getSortMetric: UseMetricTreeResult["getSortMetric"];
  /**
   * The sortMetricGroups of useMetricTree.
   */
  sortMetricGroups: UseMetricTreeResult["sortMetricGroups"];
}

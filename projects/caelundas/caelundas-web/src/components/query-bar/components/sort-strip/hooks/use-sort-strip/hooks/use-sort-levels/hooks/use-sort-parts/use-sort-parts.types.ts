import type { UseMetricValuesResult } from "../../../../../../../../../layouts/components/metrics/hooks/use-metric-values/use-metric-values.types";
import type { UseGroupStripItemsResult } from "../../../../../../../filter-strip/hooks/use-group-strip-items/use-group-strip-items.types";
import type { UseFacetMenuResult } from "../../../../../../../select-strip/hooks/use-facet-menu/use-facet-menu.types";

// 🏷️ Types

/**
 * What sort parts gives.
 */
export interface UseSortPartsResult {
  /**
   * The isOfferedRow of useGroupStripItems.
   */
  isOfferedRow: UseGroupStripItemsResult["isOfferedRow"];
  /**
   * The moveListItem of useFacetMenu.
   */
  moveListItem: UseFacetMenuResult["moveListItem"];
  /**
   * The resolveMetrics of useMetricValues.
   */
  resolveMetrics: UseMetricValuesResult["resolveMetrics"];
}

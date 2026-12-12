import type { UseFacetMenuResult } from "../../../../controls/use-facet-menu/use-facet-menu.types";
import type { UseGroupStripItemsResult } from "../../../../group-strip/use-group-strip-items/use-group-strip-items.types";
import type { UseMetricValuesResult } from "../../../../layout-database/use-metric-values/use-metric-values.types";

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

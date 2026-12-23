import type { UseFacetMenuResult } from "../../../../../../../../../layouts/components/layout-sections/components/layout-database-table/components/table-head-strip/hooks/use-facet-menu/use-facet-menu.types";
import type { UseGroupStripItemsResult } from "../../../../../../../../hooks/use-group-strip-items/use-group-strip-items.types";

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
}

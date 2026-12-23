import type { UseFacetMenuResult } from "../../../../../../../../../layouts/components/layout-sections/components/layout-database-table/components/table-head-strip/hooks/use-facet-menu/use-facet-menu.types";
import type { UseTableResult } from "../../../../../../../../../layouts/components/layout-sections/components/layout-database-table/hooks/use-table/use-table.types";
import type { UseGroupStripItemsResult } from "../../../../../../../../hooks/use-group-strip-items/use-group-strip-items.types";

// 🏷️ Types

/**
 * The table's parts, which the columns resolve through.
 */
export interface UseSelectPartsProperties {
  table: UseTableResult;
}

/**
 * What select parts gives.
 */
export interface UseSelectPartsResult {
  /**
   * The isOfferedRow of useGroupStripItems.
   */
  isOfferedRow: UseGroupStripItemsResult["isOfferedRow"];
  /**
   * The moveListItem of useFacetMenu.
   */
  moveListItem: UseFacetMenuResult["moveListItem"];
  /**
   * The resolveColumns of useTable.
   */
  resolveColumns: UseTableResult["resolveColumns"];
}

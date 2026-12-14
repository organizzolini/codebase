import type { UseFacetMenuResult } from "../../../../controls/use-facet-menu/use-facet-menu.types";
import type { UseGroupStripItemsResult } from "../../../../group-strip/use-group-strip-items/use-group-strip-items.types";
import type { UseTableResult } from "../../../../layout-database-table/use-table/use-table.types";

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

import type { UseTableResult } from "../../../../../../../../../layouts/components/table/hooks/use-table/use-table.types";
import type { UseGroupStripItemsResult } from "../../../../../../../filter-strip/hooks/use-group-strip-items/use-group-strip-items.types";
import type { UseFacetMenuResult } from "../../../../../use-facet-menu/use-facet-menu.types";

// 🏷️ Types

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

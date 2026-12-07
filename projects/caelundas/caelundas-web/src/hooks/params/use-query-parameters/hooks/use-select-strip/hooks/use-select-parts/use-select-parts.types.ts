import type { UseChipMenuResult } from "../../../../../../controls/use-chip-menu/use-chip-menu.types";
import type { UseGroupStripItemsResult } from "../../../../../../group-strip/use-group-strip-items/use-group-strip-items.types";
import type { UseGroupStripResult } from "../../../../../../group-strip/use-group-strip/use-group-strip.types";
import type { UseTableResult } from "../../../../../../skyfield/use-table/use-table.types";

// 🏷️ Types

/**
 * What select parts gives.
 */
export interface UseSelectPartsResult {
  /**
   * The createGroupItems of useGroupStrip.
   */
  createGroupItems: UseGroupStripResult["createGroupItems"];
  /**
   * The isOfferedRow of useGroupStripItems.
   */
  isOfferedRow: UseGroupStripItemsResult["isOfferedRow"];
  /**
   * The moveListItem of useChipMenu.
   */
  moveListItem: UseChipMenuResult["moveListItem"];
  /**
   * The resolveColumns of useTable.
   */
  resolveColumns: UseTableResult["resolveColumns"];
}

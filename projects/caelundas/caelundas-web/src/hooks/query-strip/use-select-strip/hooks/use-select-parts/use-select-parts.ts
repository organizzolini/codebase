import { useFacetMenu } from "../../../../controls/use-facet-menu/use-facet-menu";
import { useGroupStripItems } from "../../../../group-strip/use-group-strip-items/use-group-strip-items";
import { useTable } from "../../../../layout-database-table/use-table/use-table";

import type { UseSelectPartsResult } from "./use-select-parts.types";

// 🧩 Hook

/**
 * Offers the select strip's rows: whether one is offered, moving a list item, and resolving columns.
 */
export function useSelectParts(): UseSelectPartsResult {
  // 🪝 Hooks
  const { resolveColumns } = useTable();
  const { moveListItem } = useFacetMenu();
  const { isOfferedRow } = useGroupStripItems();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { isOfferedRow, moveListItem, resolveColumns };
}

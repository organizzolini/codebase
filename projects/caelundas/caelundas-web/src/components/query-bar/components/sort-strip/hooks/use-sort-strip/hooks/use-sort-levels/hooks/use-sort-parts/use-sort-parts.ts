import { useFacetMenu } from "../../../../../../../../../layouts/components/layout-sections/components/layout-database-table/components/table-head-strip/hooks/use-facet-menu/use-facet-menu";
import { useGroupStripItems } from "../../../../../../../../hooks/use-group-strip-items/use-group-strip-items";

import type { UseSortPartsResult } from "./use-sort-parts.types";

// 🧩 Hook

/**
 * Offers the sort strip's rows: whether one is offered, and moving a list item.
 */
export function useSortParts(): UseSortPartsResult {
  // 🪝 Hooks
  const { moveListItem } = useFacetMenu();
  const { isOfferedRow } = useGroupStripItems();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { isOfferedRow, moveListItem };
}

import { useTable } from "../../../../../../../../../layouts/components/table/hooks/use-table/use-table";
import { useGroupStripItems } from "../../../../../../../filter-strip/hooks/use-group-strip-items/use-group-strip-items";
import { useFacetMenu } from "../../../../../use-facet-menu/use-facet-menu";

import type { UseSelectPartsResult } from "./use-select-parts.types";

// 🧩 Hook

/**
 * Gives the select parts functions.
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

import { ArrowDown, ArrowUp } from "lucide-react";

import type { SortDirection } from "../../../../../../../../graphql/generated/operations";
import type { UseQueryFacetResult } from "./use-query-facet.types";

// 🧩 Hook

/**
 * Names a facet button's direction: its arrow, label and the direction Reverse turns to; nothing for a facet with none.
 */
export function useQueryFacet(
  label: string,
  direction: SortDirection | undefined,
): UseQueryFacetResult {
  // 🪝 Hooks

  // 🏗 Setup
  if (direction === undefined) {
    return undefined;
  }

  const isAscending = direction === "ASC";
  const name = isAscending ? "ascending" : "descending";

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    ariaLabel: `Sorted by ${label}, ${name}`,
    Arrow: isAscending ? ArrowUp : ArrowDown,
    name,
    reverseTo: isAscending ? "DESC" : "ASC",
  };
}

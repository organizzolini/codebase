import { useMemo } from "react";

import { createEventGroupFields } from "../../../../../components/querying/query-bar/components/query-data/components/data-search/calendar-search.utilities";

import type {
  UseCellGroupOrderingProperties,
  UseCellGroupOrderingResult,
} from "./use-cell-group-ordering.types";

// 🧩 Hook

/**
 * Gives the fields from the facets, and the API's group order, which order the groups of a cell.
 */
export function useCellGroupOrdering(
  properties: Readonly<UseCellGroupOrderingProperties>,
): UseCellGroupOrderingResult {
  const { facets, groupOrder } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const fields = useMemo(() => createEventGroupFields(facets), [facets]);
  const cellGroupOrdering = useMemo(
    () => ({ fields, groupOrder }),
    [fields, groupOrder],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { cellGroupOrdering };
}

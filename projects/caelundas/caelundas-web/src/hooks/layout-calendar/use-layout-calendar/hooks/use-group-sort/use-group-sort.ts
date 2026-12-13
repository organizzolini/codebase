import { useMemo } from "react";

import { createEventGroupFields } from "../../../../../components/querying/query-bar/components/query-data/components/data-search/calendar-search.utilities";

import type {
  UseGroupSortProperties,
  UseGroupSortResult,
} from "./use-group-sort.types";

// 🧩 Hook

/**
 * Gives the fields from the facets, and the API's group order, which order the groups of a cell.
 */
export function useGroupSort(
  properties: Readonly<UseGroupSortProperties>,
): UseGroupSortResult {
  const { facets, groupOrder } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const fields = useMemo(() => createEventGroupFields(facets), [facets]);
  const groupSort = useMemo(
    () => ({ fields, groupOrder }),
    [fields, groupOrder],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { groupSort };
}

import { useMemo } from "react";

import { useCalendarGroups } from "../../../../query-data/use-calendar-groups/use-calendar-groups";

import type {
  UseGroupSortProperties,
  UseGroupSortResult,
} from "./use-group-sort.types";

// 🧩 Hook

/**
 * Orders the tag roots from the facets, and the groups of a cell by the sorts and those roots.
 */
export function useGroupSort(
  properties: Readonly<UseGroupSortProperties>,
): UseGroupSortResult {
  const { facets, sort } = properties;

  // 🪝 Hooks
  const { getRootOrder, toGroupSort } = useCalendarGroups();

  // 🏗 Setup
  const roots = useMemo(() => getRootOrder(facets), [facets, getRootOrder]);
  const groupSort = useMemo(
    () => toGroupSort(sort, roots),
    [roots, sort, toGroupSort],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { groupSort, roots };
}

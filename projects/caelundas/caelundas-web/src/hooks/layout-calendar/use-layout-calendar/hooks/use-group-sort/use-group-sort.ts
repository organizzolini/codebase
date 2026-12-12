import { useCallback, useMemo } from "react";

import {
  AGGREGATE_SORT_KEYS,
  EVENT_ORDERED_SORT_KEYS,
} from "../../../../../components/querying/query-bar/components/query-data/components/data-groups/calendar-groups.constants";
import { createEventGroupFields } from "../../../../../components/querying/query-bar/components/query-data/components/data-search/calendar-search.utilities";

import type { QuerySortLevel } from "../../../../../components/querying/query-bar/components/sort-strip/sort-strip.types";
import type { FacetFieldsFragment } from "../../../../../graphql/generated/operations";
import type {
  UseGroupSortProperties,
  UseGroupSortResult,
} from "./use-group-sort.types";

// 🧩 Hook

/**
 * Gives the fields from the facets, and the sorts and tag roots that order the groups of a cell.
 */
export function useGroupSort(
  properties: Readonly<UseGroupSortProperties>,
): UseGroupSortResult {
  const { facets, sort } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  /**
   * Each tag root's rank: API order, default-grouped roots first.
   */
  const getRootOrder = useCallback(
    (facetList: readonly FacetFieldsFragment[]): Map<string, number> => {
      const order = new Map<string, number>();

      for (const [index, facet] of facetList.entries()) {
        order.set(
          facet.name,
          facet.isDefaultGroup ? index : facetList.length + index,
        );
      }

      return order;
    },
    [],
  );

  /**
   * The measuring sorts, and whether the API ordered events.
   */
  const toGroupSort = useCallback(
    (
      sorts: readonly QuerySortLevel[] | undefined,
    ): Readonly<{ aggregates: QuerySortLevel[]; isSorted: boolean }> => {
      const levels = sorts ?? [];
      const aggregates: QuerySortLevel[] = [];

      // Only the levels before the first event sort count: an earlier level wins.
      for (const level of levels) {
        if (!AGGREGATE_SORT_KEYS.has(level.sortKey)) {
          break;
        }

        aggregates.push(level);
      }

      let isSorted = false;

      for (const level of levels) {
        if (EVENT_ORDERED_SORT_KEYS.has(level.sortKey)) {
          isSorted = true;
          break;
        }
      }

      return { aggregates, isSorted };
    },
    [],
  );

  const fields = useMemo(() => createEventGroupFields(facets), [facets]);
  const roots = useMemo(() => getRootOrder(facets), [facets, getRootOrder]);
  const groupSort = useMemo(
    () => ({ ...toGroupSort(sort), fields, roots }),
    [fields, roots, sort, toGroupSort],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { groupSort };
}

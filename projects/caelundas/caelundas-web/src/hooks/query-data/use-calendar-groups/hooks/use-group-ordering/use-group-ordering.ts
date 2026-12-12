import { useCallback } from "react";

import { useEventGroupOrder } from "../../../../group-strip/use-event-group-order/use-event-group-order";

import type { CalendarEventGroup } from "../../../../../components/querying/query-bar/components/query-data/components/data-groups/calendar-groups.types";
import type { QuerySortLevel } from "../../../../../components/querying/query-bar/components/sort-strip/sort-strip.types";
import type { UseGroupOrderingResult } from "./use-group-ordering.types";

// 🧩 Hook

/**
 * Orders groups by the aggregate sorts: each sort's measure and direction, ties broken by the later sorts.
 */
export function useGroupOrdering(): UseGroupOrderingResult {
  // 🪝 Hooks
  const { compareNatural } = useEventGroupOrder();

  // 🏗 Setup

  // 💪 Handlers
  /**
   * A group's count or first-start number, for sorting.
   */
  const measureGroup = useCallback(
    (group: CalendarEventGroup, isCount: boolean): number => {
      if (isCount) {
        return group.events.length;
      }

      let first = Number.POSITIVE_INFINITY;

      // A loop rather than a mapping callback keeps the call stacks shallow.
      for (const event of group.events) {
        first = Math.min(first, event.start.getTime());
      }

      return first;
    },
    [],
  );

  /**
   * Compares two groups under one sort: by rank or measure, directed.
   */
  const createCompare = useCallback(
    (
      sort: QuerySortLevel,
    ): ((left: CalendarEventGroup, right: CalendarEventGroup) => number) => {
      const sign = sort.sortDirection === "DESC" ? -1 : 1;
      const isCount = sort.sortKey === "COUNT";

      return (left, right) =>
        sign *
        (sort.sortKey === "ORDER"
          ? compareNatural(left.rank, right.rank)
          : measureGroup(left, isCount) - measureGroup(right, isCount));
    },
    [compareNatural, measureGroup],
  );

  /**
   * Orders groups by the aggregate sorts, later ones breaking ties.
   */
  const orderByAggregates = useCallback(
    (
      groups: CalendarEventGroup[],
      sorts: readonly QuerySortLevel[],
    ): CalendarEventGroup[] => {
      if (sorts.length === 0) {
        return groups;
      }

      let ordered = groups;

      // The last sort first, each one stable, so an earlier sort decides and a later one breaks its ties.
      for (const sort of sorts.toReversed()) {
        ordered = ordered.toSorted(createCompare(sort));
      }

      return ordered;
    },
    [createCompare],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { orderByAggregates };
}

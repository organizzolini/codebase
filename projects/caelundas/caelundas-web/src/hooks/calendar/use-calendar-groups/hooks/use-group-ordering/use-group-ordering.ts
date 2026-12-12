import { useEventGroupOrder } from "../../../../group-strip/use-event-group-order/use-event-group-order";

import type { CalendarEventGroup } from "../../../../../components/querying/query-bar/components/query-data/components/data-groups/calendar-groups.types";
import type { QuerySortLevel } from "../../../../../components/querying/query-bar/components/sort-strip/sort-strip.types";
import type { UseGroupOrderingResult } from "./use-group-ordering.types";

// 🧩 Hook

/**
 * Gives the group ordering functions.
 */
export function useGroupOrdering(): UseGroupOrderingResult {
  // 🪝 Hooks
  const { compareNatural } = useEventGroupOrder();

  // 🏗 Setup

  // 💪 Handlers
  /**
   * Orders the groups by the aggregate sorts, later ones breaking ties; groups that tie keep their order.
   */
  function orderByAggregates(
    groups: CalendarEventGroup[],
    sorts: readonly QuerySortLevel[],
  ): CalendarEventGroup[] {
    if (sorts.length === 0) {
      return groups;
    }

    let ordered = groups;

    // The last sort first, each one stable, so an earlier sort decides and a later one breaks its ties.
    for (const sort of sorts.toReversed()) {
      const sign = sort.sortDirection === "DESC" ? -1 : 1;

      ordered = ordered.toSorted(
        (left, right) =>
          sign *
          (sort.sortKey === "ORDER"
            ? compareNatural(left.rank, right.rank)
            : measureGroup(left, sort.sortKey === "COUNT") -
              measureGroup(right, sort.sortKey === "COUNT")),
      );
    }

    return ordered;
  }

  // ♻️ Lifecycle

  // 🎁 Result
  return { orderByAggregates };
}

// 🔏 Private Functions

/**
 * A group's number under a count or first sort: its events, or when its first starts.
 */
function measureGroup(group: CalendarEventGroup, isCount: boolean): number {
  if (isCount) {
    return group.events.length;
  }

  let first = Number.POSITIVE_INFINITY;

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const event of group.events) {
    first = Math.min(first, event.start.getTime());
  }

  return first;
}

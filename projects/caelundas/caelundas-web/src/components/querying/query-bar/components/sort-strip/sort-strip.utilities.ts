import { EVENT_SORT_DIRECTIONS, EVENT_SORT_KEYS } from "./sort-strip.constants";

import type { EventSortLevelInput } from "../../../../../graphql/generated/operations";
import type { GroupSort } from "../group-strip/components/event-group-tree/event-group-tree.types";

// 🌎 Public Functions

/**
 * The sorts as the API's sort input, in order; a metric sort has none, the metric layouts order it.
 */
export function toEventSortInput(
  sorts: readonly GroupSort[],
): EventSortLevelInput[] {
  const levels: EventSortLevelInput[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const sort of sorts) {
    if (sort.key === "metric") {
      continue;
    }

    levels.push({
      sortDirection: EVENT_SORT_DIRECTIONS[sort.direction],
      sortKey: EVENT_SORT_KEYS[sort.key],
      ...(sort.metric === undefined ? {} : { metric: sort.metric }),
      ...(sort.tag === undefined ? {} : { tag: sort.tag }),
    });
  }

  return levels;
}

// 🔏 Private Functions

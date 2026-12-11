import { API_KEYS, METRIC_SLUGS } from "./sort-strip.constants";

import type { EventSortLevelInput } from "../../../../../graphql/generated/operations";
import type { QuerySortLevel } from "./sort-strip.types";

// 🌎 Public Functions

/**
 * The API's levels: tag order is a tag with no tag; name, count, duration, start and end are metrics.
 */
export function toSortLevelInputs(
  levels: readonly QuerySortLevel[],
): EventSortLevelInput[] {
  const inputs: EventSortLevelInput[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const level of levels) {
    const { sortKey } = level;

    inputs.push({
      metric:
        sortKey === "METRIC"
          ? (level.metric ?? null)
          : (METRIC_SLUGS[sortKey] ?? null),
      sortDirection: level.sortDirection ?? null,
      sortKey: API_KEYS[sortKey],
      tag: sortKey === "TAG" ? (level.tag ?? null) : null,
    });
  }

  return inputs;
}

// 🔏 Private Functions

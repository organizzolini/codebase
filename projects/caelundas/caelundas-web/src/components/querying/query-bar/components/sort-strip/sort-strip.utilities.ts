import {
  EVENT_SORT_DIRECTIONS,
  EVENT_SORT_KEYS,
  URL_SORT_DIRECTIONS,
  URL_SORT_KEYS,
} from "./sort-strip.constants";

import type {
  EventSortLevelInput,
  SortDirection,
} from "../../../../../graphql/generated/operations";
import type { UrlSort } from "../../../../calendar/events-calendar/calendar-search.schemas";

// 🌎 Public Functions

/**
 * The sort levels a link's sorts name, as the API's input, in order.
 */
export function toSortLevels(
  sorts: readonly UrlSort[] | undefined,
): EventSortLevelInput[] {
  const levels: EventSortLevelInput[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const sort of sorts ?? []) {
    levels.push({
      sortDirection: EVENT_SORT_DIRECTIONS[sort.direction],
      sortKey: EVENT_SORT_KEYS[sort.key],
      ...(sort.metric === undefined ? {} : { metric: sort.metric }),
      ...(sort.tag === undefined ? {} : { tag: sort.tag }),
    });
  }

  return levels;
}

/**
 * The link's direction for the API's; none when the level names none.
 */
export function toUrlDirection(
  direction: null | SortDirection | undefined,
): undefined | UrlSort["direction"] {
  return direction === undefined || direction === null
    ? undefined
    : URL_SORT_DIRECTIONS[direction];
}

/**
 * The link's key for a level's; none when the level names none.
 */
export function toUrlKey(
  level: EventSortLevelInput,
): undefined | UrlSort["key"] {
  return level.sortKey === undefined || level.sortKey === null
    ? undefined
    : URL_SORT_KEYS[level.sortKey];
}

/**
 * The link's sorts for sort levels; a level without a key has none, a missing direction is ascending.
 */
export function toUrlSorts(
  levels: readonly EventSortLevelInput[] | undefined,
): undefined | UrlSort[] {
  if (levels === undefined) {
    return undefined;
  }

  const sorts: UrlSort[] = [];

  for (const level of levels) {
    const sort = toUrlSort(level);

    if (sort !== undefined) {
      sorts.push(sort);
    }
  }

  return sorts;
}

// 🔏 Private Functions

/**
 * The link's sort for a level; none when the level names no key.
 */
function toUrlSort(level: EventSortLevelInput): undefined | UrlSort {
  const key = toUrlKey(level);

  if (key === undefined) {
    return undefined;
  }

  return {
    direction: toUrlDirection(level.sortDirection) ?? "asc",
    key,
    ...(typeof level.metric === "string" ? { metric: level.metric } : {}),
    ...(typeof level.tag === "string" ? { tag: level.tag } : {}),
  };
}

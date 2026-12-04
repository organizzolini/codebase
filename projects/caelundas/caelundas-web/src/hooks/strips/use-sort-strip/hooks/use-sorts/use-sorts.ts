import { useMemo } from "react";

import { parseMetrics } from "../../../../../components/calendar-display/calendar-metrics/calendar-metrics.utilities";
import {
  METRIC_SORT_PREFIX,
  SORT_OPTIONS,
  TAG_SORT_PREFIX,
} from "../../../../../components/calendar-query/calendar-sort-strip/calendar-sort-strip.constants";

import type { GroupSort } from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.types";
import type { UseSortsResult } from "./use-sorts.types";

// 🧩 Hook

/**
 * Holds toSortToken, toSortValue, parseSortToken, toSorts.
 */
export function useSorts(): UseSortsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** A sort's token in the list: its key, or its tag. */
    const toSortToken = (sort: GroupSort): string => {
      if (sort.key === "metric") {
        return `${METRIC_SORT_PREFIX}${sort.metric ?? ""}`;
      }

      return sort.key === "tag"
        ? `${TAG_SORT_PREFIX}${sort.tag ?? ""}`
        : sort.key;
    };
    /**
     * The values ticked for sorts: one for each.
     */
    const toSortValue = (sorts: readonly GroupSort[]): string[] => {
      return sorts.map((sort) => toSortToken(sort));
    };
    /** The sort a ticked value names. */
    const parseSortToken = (token: string): GroupSort | undefined => {
      if (token.startsWith(METRIC_SORT_PREFIX)) {
        const metric = parseMetrics(
          token.slice(METRIC_SORT_PREFIX.length),
        )?.[0];

        return metric === undefined
          ? undefined
          : { direction: "asc", key: "metric", metric };
      }

      if (token.startsWith(TAG_SORT_PREFIX)) {
        return {
          direction: "asc",
          key: "tag",
          tag: token.slice(TAG_SORT_PREFIX.length),
        };
      }

      const option = SORT_OPTIONS.find((candidate) => candidate.key === token);

      return option === undefined
        ? undefined
        : { direction: "asc", key: option.key };
    };
    /** The sorts after a list click: ticked ones keep their place. */
    const toSorts = (
      next: readonly string[],
      previous: readonly GroupSort[],
    ): GroupSort[] | undefined => {
      const kept = previous.filter((sort) => next.includes(toSortToken(sort)));
      const keptTokens = new Set(kept.map((sort) => toSortToken(sort)));
      const added: GroupSort[] = [];

      for (const token of next) {
        const sort = keptTokens.has(token) ? undefined : parseSortToken(token);

        if (sort !== undefined) {
          added.push(sort);
        }
      }

      const sorts = [...kept, ...added];

      return sorts.length === 0 ? undefined : sorts;
    };

    return { parseSortToken, toSorts, toSortToken, toSortValue };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}

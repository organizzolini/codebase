import { useCallback } from "react";

import { METRIC_SLUG_PATTERN } from "../../../../../components/layouts/layout-database-metrics/layout-database-metrics.constants";
import { SORT_SIGNS } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-tree/event-group-tree.constants";

import { NO_RANK } from "./use-metric-compare.constants";

import type { MetricGroup } from "../../../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";
import type { QuerySortLevel } from "../../../../../components/querying/query-bar/components/sort-strip/sort-strip.types";
import type { UseEventGroupOrderResult } from "../../../../group-strip/use-event-group-order/use-event-group-order.types";
import type { UseMetricValuesResult } from "../../../use-metric-values/use-metric-values.types";
import type { UseMetricCompareResult } from "./use-metric-compare.types";

// 🧩 Hook

/**
 * Gives the compare function of two metric groups under one sort.
 */
export function useMetricCompare(
  readers: Readonly<{
    compareNatural: UseEventGroupOrderResult["compareNatural"];
    findMetricValue: UseMetricValuesResult["findMetricValue"];
  }>,
): UseMetricCompareResult {
  const { compareNatural, findMetricValue } = readers;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  /**
   * A sort's metric: its own, event count or first start, else none.
   */
  const getSortMetric = useCallback(
    (sort: QuerySortLevel): string | undefined => {
      if (sort.sortKey === "COUNT") {
        return "events";
      }

      if (sort.sortKey === "START") {
        return "first-start";
      }

      if (sort.sortKey === "DURATION") {
        return "duration";
      }

      if (
        sort.sortKey !== "METRIC" ||
        sort.metric === undefined ||
        sort.metric === null
      ) {
        return undefined;
      }

      return METRIC_SLUG_PATTERN.test(sort.metric) ? sort.metric : undefined;
    },
    [],
  );

  /**
   * A group's number for a metric, none when it has no data.
   */
  const readValue = useCallback(
    (group: MetricGroup, metric: string): number | undefined =>
      findMetricValue(group.values, metric)?.value ?? undefined,
    [findMetricValue],
  );

  /**
   * Orders groups by rank, name or metric; no data last.
   */
  const compareMetricGroups = useCallback(
    (
      sort: QuerySortLevel,
      pair: readonly [MetricGroup, MetricGroup],
    ): number => {
      const [left, right] = pair;
      const sign = SORT_SIGNS[sort.sortDirection ?? "ASC"];
      const metric = getSortMetric(sort);

      if (metric !== undefined) {
        const [first, second] = [
          readValue(left, metric),
          readValue(right, metric),
        ];

        if (first === undefined || second === undefined) {
          return Number(first === undefined) - Number(second === undefined);
        }

        return sign * (first - second);
      }

      if (sort.sortKey === "NAME") {
        return sign * compareNatural(left.label, right.label);
      }

      return sign * compareNatural(left.rank ?? NO_RANK, right.rank ?? NO_RANK);
    },
    [compareNatural, getSortMetric, readValue],
  );

  /**
   * Orders groups by several sorts, each next sort breaking ties.
   */
  const createGroupCompare = useCallback(
    (
      sorts: readonly QuerySortLevel[],
    ): ((left: MetricGroup, right: MetricGroup) => number) =>
      (left, right) => {
        for (const sort of sorts) {
          const result = compareMetricGroups(sort, [left, right]);

          if (result !== 0) {
            return result;
          }
        }

        return 0;
      },
    [compareMetricGroups],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { compareMetricGroups, createGroupCompare, getSortMetric };
}

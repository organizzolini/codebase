import { useCallback } from "react";

import { NO_RANK } from "../../../../../components/layouts/layout-database-metrics/components/calendar-metrics-tree/calendar-metrics-tree.constants";
import { METRIC_SLUG_PATTERN } from "../../../../../components/layouts/layout-database-metrics/layout-database-metrics.constants";
import { SORT_SIGNS } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-tree/event-group-tree.constants";

import type { MetricGroup } from "../../../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";
import type { QuerySortLevel } from "../../../../../components/querying/query-bar/components/sort-strip/sort-strip.types";
import type { UseEventGroupOrderResult } from "../../../../group-strip/use-event-group-order/use-event-group-order.types";
import type { UseMetricValuesResult } from "../../../use-metric-values/use-metric-values.types";
import type { UseMetricCompareResult } from "./use-metric-compare.types";

// 🧩 Hook

/**
 * Gives the comparer of two metric groups under one sort.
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
   * The metric a sort measures: its own, or the event count or first start; none for a name or order.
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
   * A group's number for a metric, zero when it has none.
   */
  const readValue = useCallback(
    (group: MetricGroup, metric: string): number =>
      findMetricValue(group.values, metric)?.value ?? 0,
    [findMetricValue],
  );

  /**
   * How two groups order under one sort: by tag rank, name, or a metric's value, a missing one counting as zero.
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
        return sign * (readValue(left, metric) - readValue(right, metric));
      }

      if (sort.sortKey === "NAME") {
        return sign * compareNatural(left.label, right.label);
      }

      return sign * compareNatural(left.rank ?? NO_RANK, right.rank ?? NO_RANK);
    },
    [compareNatural, getSortMetric, readValue],
  );

  /**
   * How two groups order under several sorts, the first deciding and each next breaking its ties.
   */
  const createGroupComparer = useCallback(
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
  return { compareMetricGroups, createGroupComparer, getSortMetric };
}

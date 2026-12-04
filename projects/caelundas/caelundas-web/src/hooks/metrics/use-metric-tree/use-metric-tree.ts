import { useMemo } from "react";

import { NO_RANK } from "../../../components/calendar-display/calendar-metrics/components/calendar-metrics-tree/calendar-metrics-tree.constants";
import { getSortMetric } from "../../../components/calendar-display/calendar-metrics/components/calendar-metrics-tree/calendar-metrics-tree.utilities";
import { compareNatural } from "../../../components/calendar-query/calendar-group-strip/components/event-group-model/components/event-group-order/event-group-order.utilities";
import { SORT_SIGNS } from "../../../components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.constants";
import { useMetricFormat } from "../use-metric-format/use-metric-format";

import type { MetricGroup } from "../../../components/calendar-display/calendar-metrics/calendar-metrics.types";
import type { GroupSort } from "../../../components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.types";
import type { UseMetricTreeResult } from "./use-metric-tree.types";

// 🧩 Hook

/**
 * Sorts the metric groups the layout shows.
 */
export function useMetricTree(): UseMetricTreeResult {
  // 🪝 Hooks
  const { findMetricValue } = useMetricFormat();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * A group's number for a metric, zero when it has none.
     */
    const readValue = (group: MetricGroup, metric: string): number => {
      return findMetricValue(group.values, metric)?.value ?? 0;
    };
    /**
     * How two groups order under one sort: by tag rank, name, or a metric's value, a missing value counting as zero.
     */
    const compareMetricGroups = (
      sort: GroupSort,
      pair: readonly [MetricGroup, MetricGroup],
    ): number => {
      const [left, right] = pair;
      const sign = SORT_SIGNS[sort.direction];
      const metric = getSortMetric(sort);

      if (metric !== undefined) {
        return sign * (readValue(left, metric) - readValue(right, metric));
      }

      if (sort.key === "name") {
        return sign * compareNatural(left.label, right.label);
      }

      return sign * compareNatural(left.rank ?? NO_RANK, right.rank ?? NO_RANK);
    };
    /**
     * The tree with every level ordered by the sorts, the first sort first; the same tree when there are none.
     */
    const sortMetricGroups = (
      groups: readonly MetricGroup[],
      sorts: readonly GroupSort[] | undefined,
    ): readonly MetricGroup[] => {
      if (sorts === undefined || sorts.length === 0) {
        return groups;
      }

      const compare = (left: MetricGroup, right: MetricGroup): number => {
        for (const sort of sorts) {
          const order = compareMetricGroups(sort, [left, right]);

          if (order !== 0) {
            return order;
          }
        }

        return 0;
      };
      const sorted = groups.map((group) => ({ ...group })).toSorted(compare);
      // A loop rather than recursion keeps the stack flat however deep it goes.
      const pending = [...sorted];

      for (let node = pending.pop(); node !== undefined; node = pending.pop()) {
        if (node.children !== undefined) {
          node.children = node.children
            .map((child) => ({ ...child }))
            .toSorted(compare);
          pending.push(...node.children);
        }
      }

      return sorted;
    };

    return { sortMetricGroups };
  }, [findMetricValue]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}

import { useCallback } from "react";

import { SORT_SIGNS } from "../../../../../layout-calendar/hooks/use-layout-calendar-groups/use-layout-calendar-groups.constants";
import { useMetricCatalog } from "../../../use-metric-catalog/use-metric-catalog";

import { NO_RANK } from "./use-metric-compare.constants";
import { getSortMetric } from "./use-metric-compare.utilities";

import type { SortingFacetInput } from "../../../../../../../../graphql/generated/operations";
import type { MetricGroup } from "../../../../../../../calendar-frame/events-api.types";
import type { UseMetricValuesResult } from "../../../use-metric-values/use-metric-values.types";
import type { UseEventGroupOrderResult } from "../use-event-group-order/use-event-group-order.types";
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
  const { catalog } = useMetricCatalog();

  // 🏗 Setup

  // 💪 Handlers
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
      sort: SortingFacetInput,
      pair: readonly [MetricGroup, MetricGroup],
    ): number => {
      const [left, right] = pair;
      const sign = SORT_SIGNS[sort.order];
      const metric = getSortMetric(catalog, sort);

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

      if (sort.field === "name") {
        return sign * compareNatural(left.label, right.label);
      }

      return sign * compareNatural(left.rank ?? NO_RANK, right.rank ?? NO_RANK);
    },
    [catalog, compareNatural, readValue],
  );

  /**
   * Orders groups by several sorts, each next sort breaking ties.
   */
  const createGroupCompare = useCallback(
    (
      sorts: readonly SortingFacetInput[],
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
  return { compareMetricGroups, createGroupCompare };
}

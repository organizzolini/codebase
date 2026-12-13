import { useCallback } from "react";

import { useTotals } from "../use-layout-database-totals/hooks/use-totals/use-totals";
import { useMetricValues } from "../use-metric-values/use-metric-values";

import type { RowFigures } from "../../../components/event-groups/event-group-database-totals/event-group-database-totals.types";
import type { MetricGroup } from "../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";
import type { MetricFieldsFragment } from "../../../graphql/generated/operations";
import type { UseTotalsSubtotalResult } from "./use-totals-subtotal.types";

// 🧩 Hook

/**
 * Reads a group's number for a metric, the previous period's, and its share of the whole.
 */
export function useTotalsSubtotal(): UseTotalsSubtotalResult {
  // 🪝 Hooks
  const { findMetricValue } = useMetricValues();
  const { getSharePercent } = useTotals();

  // 🏗 Setup
  // A group's number for a metric, the previous period's, and its share of the whole when the metric adds up.
  const readRowFigures = useCallback(
    (
      group: MetricGroup,
      metric: MetricFieldsFragment,
      whole: null | number,
    ): RowFigures => {
      const measured = findMetricValue(group.values, metric.slug);
      const value = measured?.value ?? null;

      return {
        previous: measured?.previous ?? null,
        share: metric.additive ? getSharePercent(value, whole) : null,
        value,
      };
    },
    [findMetricValue, getSharePercent],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { readRowFigures };
}

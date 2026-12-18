import { useCallback } from "react";

import { useMetricValues } from "../../../../../../hooks/use-metric-values/use-metric-values";
import { useTotals } from "../../../../hooks/use-totals/use-totals";

import type { MetricFieldsFragment } from "../../../../../../../../../../graphql/generated/operations";
import type { MetricGroup } from "../../../../../../../../../index-calendar/components/layout-groups-provider/hooks/use-kept-groups/events-api.types";
import type { RowFigures } from "../../event-group-database-totals.types";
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

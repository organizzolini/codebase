import { useMetricValues } from "../../../../../../hooks/use-metric-values/use-metric-values";
import { useTotals } from "../../../../hooks/use-totals/use-totals";

import type { MetricFieldsFragment } from "../../../../../../../../../../graphql/generated/operations";
import type { MetricGroup } from "../../../../../../metrics.types";
import type { RowFigures } from "../../components/totals-subtotal/totals-subtotal.types";
import type { UseTotalsSubtotalResult } from "./use-totals-subtotal.types";

// 🧩 Hook

/**
 * Gives the totals subtotal functions.
 */
export function useTotalsSubtotal(): UseTotalsSubtotalResult {
  // 🪝 Hooks
  const { findMetricValue } = useMetricValues();
  const { getSharePercent } = useTotals();

  // 🏗 Setup

  // 💪 Handlers
  /**
   * A group's number for a metric, the previous period's, and its share of the whole when the metric adds up.
   */
  function readRowFigures(
    group: MetricGroup,
    metric: MetricFieldsFragment,
    whole: null | number,
  ): RowFigures {
    const measured = findMetricValue(group.values, metric.slug);
    const value = measured?.value ?? null;

    return {
      previous: measured?.previous ?? null,
      share: metric.additive ? getSharePercent(value, whole) : null,
      value,
    };
  }

  // ♻️ Lifecycle

  // 🎁 Result
  return { readRowFigures };
}

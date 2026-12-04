import { useMetricFormat } from "../use-metric-format/use-metric-format";
import { useTotals } from "../use-totals/use-totals";

import type {
  MetricDescriptor,
  MetricGroup,
} from "../../../components/calendar-display/calendar-metrics/calendar-metrics.types";
import type { UseRowFiguresResult } from "./use-row-figures.types";

// 🧩 Hook

/**
 * A group's number for a metric, the previous period's, and its share of the whole when the metric adds up.
 */
export function useRowFigures(
  group: MetricGroup,
  metric: MetricDescriptor,
  whole: null | number,
): UseRowFiguresResult {
  // 🪝 Hooks
  const { findMetricValue } = useMetricFormat();
  const { getSharePercent } = useTotals();

  // 🏗 Setup
  const measured = findMetricValue(group.values, metric.slug);
  const value = measured?.value ?? null;

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    previous: measured?.previous ?? null,
    share: metric.additive ? getSharePercent(value, whole) : null,
    value,
  };
}

import { getSortMetric } from "../../../components/layouts/metrics/components/calendar-metrics-tree/calendar-metrics-tree.utilities";

import type { MetricsData } from "../../../components/layouts/metrics/metrics.types";
import type { GroupSort } from "../../../components/querying/query-bar/components/group-strip/components/event-group-tree/event-group-tree.types";

// 🔏 Private Functions

// 🌎 Public Functions

/**
 * The metrics to read: those shown, then any a sort orders by that are not, so a sort never ranks by nothing.
 */
export function addSortMetrics(
  metrics: readonly string[],
  sorts: readonly GroupSort[] | undefined,
): readonly string[] {
  const wanted = new Set(metrics);

  for (const sort of sorts ?? []) {
    const metric = getSortMetric(sort);

    if (metric !== undefined) {
      wanted.add(metric);
    }
  }

  return wanted.size === metrics.length ? metrics : [...wanted];
}

/**
 * The totals of the metrics shown only, the others having been read to sort by.
 */
export function keepShownTotals(
  data: MetricsData,
  metrics: readonly string[],
): MetricsData {
  return data.total.every((value) => metrics.includes(value.metric))
    ? data
    : {
        ...data,
        total: data.total.filter((value) => metrics.includes(value.metric)),
      };
}

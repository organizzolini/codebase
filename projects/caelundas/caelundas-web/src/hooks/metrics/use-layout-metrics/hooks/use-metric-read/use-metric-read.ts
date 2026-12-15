import { useRangeNavigation } from "../../../../layout-database-table/use-range-navigation/use-range-navigation";
import { useRangeDates } from "../../../../query-data/use-range-dates/use-range-dates";
import { useMetricTree } from "../../../use-metric-tree/use-metric-tree";
import { useLayoutMetrics } from "../../use-layout-metrics";
import { toMetricQuery } from "../../use-layout-metrics.utilities";

import type {
  UseMetricReadOptions,
  UseMetricReadResult,
} from "./use-metric-read.types";

// 🧩 Hook

/**
 * Gives the whole set's totals, the toolbar's steps by days, and the query a metric layout reads its groups by.
 */
export function useMetricRead(
  options: Readonly<UseMetricReadOptions>,
): UseMetricReadResult {
  // 🪝 Hooks
  useRangeNavigation({
    anchor: options.anchor,
    lastDay: options.lastDay,
    onNavigationChange: options.onNavigationChange,
    onRangeChange: options.onRangeChange,
    timeZone: options.timeZone,
  });
  // The tree and the range are read beside the metrics, not within them, so the stack of a read stays shallow.
  const { getSortMetric } = useMetricTree();
  const { getRangeDates } = useRangeDates();
  const read = useLayoutMetrics(options, { getRangeDates, getSortMetric });

  // 🏗 Setup
  const query = toMetricQuery({ ...options, ...read });

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { query, read };
}

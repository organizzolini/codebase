import { toRangeDates } from "../../../components/querying/query-bar/components/query-data/components/data-days/calendar-days.utilities";
import { useRangeNavigation } from "../../layout-database-table/use-range-navigation/use-range-navigation";

import type {
  UseLayoutMetricsOptions,
  UseLayoutMetricsResult,
} from "./use-layout-metrics.types";

// 🧩 Hook

/**
 * Gives the metrics the load read, with the days and metrics they were read by, and the toolbar its steps by days.
 */
export function useLayoutMetrics(
  options: Readonly<UseLayoutMetricsOptions>,
): UseLayoutMetricsResult {
  const { anchor, lastDay, loadedMetrics } = options;

  // 🪝 Hooks
  useRangeNavigation({
    anchor,
    lastDay,
    onNavigationChange: options.onNavigationChange,
    onRangeChange: options.onRangeChange,
    timeZone: options.timeZone,
  });

  // 🏗 Setup
  const { first, last } = toRangeDates(anchor, lastDay);
  // Until the load lands, the days are those it will read and no metrics are known.
  const loaded = loadedMetrics ?? {
    data: undefined,
    days: [first, last] as const,
    metrics: [],
    readMetrics: [],
  };

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...loaded, status: loadedMetrics === null ? "loading" : "ready" };
}

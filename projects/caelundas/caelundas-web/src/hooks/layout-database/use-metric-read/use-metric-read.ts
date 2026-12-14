import { useTableOpen } from "../../query/use-group-query/hooks/use-table-open/use-table-open";
import { useLayoutMetrics } from "../use-layout-metrics/use-layout-metrics";
import { toMetricQuery } from "../use-layout-metrics/use-layout-metrics.utilities";

import type {
  UseMetricReadOptions,
  UseMetricReadResult,
} from "./use-metric-read.types";

// 🧩 Hook

/**
 * Gives the whole set's totals, the shared open groups, and the query a metric layout reads its groups by.
 */
export function useMetricRead(
  options: Readonly<UseMetricReadOptions>,
): UseMetricReadResult {
  // 🪝 Hooks
  const read = useLayoutMetrics(options);
  const open = useTableOpen();

  // 🏗 Setup
  const query = toMetricQuery({ ...options, ...read });

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { open, query, read };
}

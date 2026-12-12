import { useMemo } from "react";

import { useMetricTree } from "../../../../params/use-metric-tree/use-metric-tree";

import type { MetricsData } from "../../../../../components/layouts/layout-database-metrics/layout-database-metrics.types";
import type { UseMetricGroupRowsResult } from "./use-metric-group-rows.types";

// 🧩 Hook

/**
 * The groups of the metrics tree the layout shows: an open group gives way to its subgroups.
 */
export function useMetricGroupRows(
  data: MetricsData | undefined,
  expanded: ReadonlySet<string>,
): UseMetricGroupRowsResult {
  // 🪝 Hooks
  const { flattenMetricGroups } = useMetricTree();
  const rows = useMemo(
    () => flattenMetricGroups(data?.groups ?? [], expanded),
    [data, expanded],
  );

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { rows };
}

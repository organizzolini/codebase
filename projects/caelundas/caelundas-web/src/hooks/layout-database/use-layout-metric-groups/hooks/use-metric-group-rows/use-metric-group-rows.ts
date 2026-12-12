import { useMemo } from "react";

import type { MetricsData } from "../../../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";
import type { UseMetricTreeResult } from "../../../use-metric-tree/use-metric-tree.types";
import type { UseMetricGroupRowsResult } from "./use-metric-group-rows.types";

// 🧩 Hook

/**
 * The groups of the metrics tree the layout shows: an open group gives way to its subgroups.
 */
export function useMetricGroupRows(
  data: MetricsData | undefined,
  expanded: ReadonlySet<string>,
  flattenMetricGroups: UseMetricTreeResult["flattenMetricGroups"],
): UseMetricGroupRowsResult {
  // 🪝 Hooks
  const rows = useMemo(
    () => flattenMetricGroups(data?.groups ?? [], expanded),
    [data, expanded, flattenMetricGroups],
  );

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { rows };
}

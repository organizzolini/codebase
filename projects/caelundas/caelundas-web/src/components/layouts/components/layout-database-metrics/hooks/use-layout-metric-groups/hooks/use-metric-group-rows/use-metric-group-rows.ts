import { useMemo } from "react";

import type { MetricGroup } from "../../../../../../../index-calendar/components/layout-groups-provider/hooks/use-kept-groups/events-api.types";
import type { UseMetricTreeResult } from "../../../use-metric-tree/use-metric-tree.types";
import type { UseMetricGroupRowsResult } from "./use-metric-group-rows.types";

// 🧩 Hook

/**
 * The groups of the metrics tree the layout shows: an open group gives way to its subgroups.
 */
export function useMetricGroupRows(
  groups: readonly MetricGroup[],
  expanded: ReadonlySet<string>,
  flattenMetricGroups: UseMetricTreeResult["flattenMetricGroups"],
): UseMetricGroupRowsResult {
  // 🪝 Hooks
  const rows = useMemo(
    () => flattenMetricGroups(groups, expanded),
    [groups, expanded, flattenMetricGroups],
  );

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { rows };
}

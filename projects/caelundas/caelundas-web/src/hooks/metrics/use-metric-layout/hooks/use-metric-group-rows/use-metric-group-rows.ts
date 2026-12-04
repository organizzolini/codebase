import { useMemo } from "react";

import { useMetricGroups } from "../../../use-metric-groups/use-metric-groups";

import type { EventMetricsData } from "../../../../../components/calendar-display/calendar-metrics/calendar-metrics.types";
import type { UseMetricGroupRowsResult } from "./use-metric-group-rows.types";

// 🧩 Hook

/**
 * The groups of the metrics tree the layout shows: an open group gives way to its subgroups.
 */
export function useMetricGroupRows(
  data: EventMetricsData | undefined,
  expanded: ReadonlySet<string>,
): UseMetricGroupRowsResult {
  // 🪝 Hooks
  const { flattenMetricGroups } = useMetricGroups();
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

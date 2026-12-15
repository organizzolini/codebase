import { useMemo } from "react";

import { useLayoutGroupExpansion } from "../../../../../layout-groups-provider/hooks/use-layout-group-expansion/use-layout-group-expansion";
import { useMetricTree } from "../use-metric-tree/use-metric-tree";

import { useMetricExpansion } from "./hooks/use-metric-expansion/use-metric-expansion";
import { useMetricGroupRows } from "./hooks/use-metric-group-rows/use-metric-group-rows";

import type { MetricsData } from "../../../../../query-bar/components/query-data/components/data-api/events-api.types";
import type {
  UseLayoutMetricGroupsOptions,
  UseLayoutMetricGroupsResult,
} from "./use-layout-metric-groups.types";

// 🧩 Hook

/**
 * Sorts the groups of the metrics, and gives the ones shown now: the open ones give way to their subgroups.
 */
export function useLayoutMetricGroups(
  metrics: MetricsData | undefined,
  options: Readonly<UseLayoutMetricGroupsOptions>,
): UseLayoutMetricGroupsResult {
  const { rootsUntilTouched = false, sort } = options;

  // 🪝 Hooks
  const { describeMetricGroups, flattenMetricGroups, sortMetricGroups } =
    useMetricTree();
  const groupExpansion = useLayoutGroupExpansion();
  // Every group the API returns, empty ones too: none is ever left out.
  const colorGroups = useMemo(
    () => sortMetricGroups(metrics?.groups ?? [], sort),
    [metrics, sort, sortMetricGroups],
  );
  const data = useMemo(
    () =>
      metrics === undefined ? undefined : { ...metrics, groups: colorGroups },
    [colorGroups, metrics],
  );
  const { expanded, open, toggle } = useMetricExpansion(data, {
    describeMetricGroups,
    groupExpansion,
    rootsUntilTouched,
  });
  const { rows } = useMetricGroupRows(data, expanded, flattenMetricGroups);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { colorGroups, data, expanded, open, rows, toggle };
}

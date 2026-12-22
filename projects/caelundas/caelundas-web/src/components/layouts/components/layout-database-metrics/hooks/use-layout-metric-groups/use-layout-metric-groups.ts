import { useMemo } from "react";

import { useKeptGroups } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-kept-groups/use-kept-groups";
import { useMetricTree } from "../use-metric-tree/use-metric-tree";

import { useMetricExpansion } from "./hooks/use-metric-expansion/use-metric-expansion";
import { useMetricGroupRows } from "./hooks/use-metric-group-rows/use-metric-group-rows";
import {
  toMetricGroups,
  toMetricSort,
} from "./use-layout-metric-groups.utilities";

import type { UseGroupLevelsResult } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/use-group-levels.types";
import type {
  UseLayoutMetricGroupsOptions,
  UseLayoutMetricGroupsResult,
} from "./use-layout-metric-groups.types";

// 🧩 Hook

/**
 * Gives the groups read as a sorted metrics tree, which are open, and those shown now; the last read stays meanwhile.
 */
export function useLayoutMetricGroups(
  levels: UseGroupLevelsResult,
  options: Readonly<UseLayoutMetricGroupsOptions>,
): UseLayoutMetricGroupsResult {
  const { open: shared, sort } = options;

  // 🪝 Hooks
  const { groups: loaded } = useKeptGroups(levels.groups);
  const { flattenMetricGroups, sortMetricGroups } = useMetricTree();
  const { failed } = levels;
  const { expanded } = shared.state;
  // Groups kept while a new tree is read show no placeholders: what waits is known only from the answer itself.
  const answered = levels.groups !== null;
  // Every group the API returns, empty ones too: none is ever left out.
  const groups = useMemo(
    () =>
      sortMetricGroups(
        toMetricGroups(loaded ?? [], {
          expanded: answered ? expanded : new Set<string>(),
          failed,
        }),
        toMetricSort(sort),
      ),
    [answered, expanded, failed, loaded, sort, sortMetricGroups],
  );
  const { open, toggle } = useMetricExpansion(groups, shared);
  const { rows } = useMetricGroupRows(groups, expanded, flattenMetricGroups);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { expanded, groups, open, rows, toggle };
}

import { useEffect } from "react";

import { useLayoutGroupExpansion } from "../../../../../../../layout-groups-provider/hooks/use-layout-group-expansion/use-layout-group-expansion";
import { NONE_OPEN } from "../../use-layout-metric-groups.constants";

import { usePickedGroup } from "./hooks/use-picked-group/use-picked-group";

import type { MetricsData } from "../../../../../../../query-bar/components/query-data/components/data-api/events-api.types";
import type { UseMetricTreeResult } from "../../../use-metric-tree/use-metric-tree.types";
import type { UseMetricExpansionResult } from "./use-metric-expansion.types";

// 🧩 Hook

/**
 * Which groups a metric layout has open, shared with the table, and how it opens or closes one, naming it for the Group strip.
 */
export function useMetricExpansion(
  data: MetricsData | undefined,
  rootsUntilTouched: boolean,
  describeMetricGroups: UseMetricTreeResult["describeMetricGroups"],
): UseMetricExpansionResult {
  // 🪝 Hooks
  const { groups } = useLayoutGroupExpansion();
  const { findPickedGroup } = usePickedGroup();
  const { dispatch, state } = groups;

  // 🏗 Setup
  // Until someone opens or closes a group, the state holds the table's lazy first path, which a chart would draw as dozens of bars.
  const base = rootsUntilTouched && !state.touched ? NONE_OPEN : undefined;
  const tree = data?.groups ?? [];

  // 💪 Handlers
  const open = (parent: string, id: string, color?: string): void => {
    const picked = findPickedGroup(tree, id, color);

    if (picked !== undefined) {
      dispatch({ base, ids: [parent, id], picked, type: "open" });
    }
  };
  const toggle = (id: string, color?: string): void => {
    dispatch({
      base,
      id,
      picked: findPickedGroup(tree, id, color),
      type: "toggle",
    });
  };

  // ♻️ Lifecycle
  useEffect(() => {
    // Only the table's groups are known to it until a tree arrives; one on the same ids leaves what is open as it is.
    if (data !== undefined) {
      dispatch({ ...describeMetricGroups(data.groups), type: "register" });
    }
  }, [data, dispatch, describeMetricGroups]);

  // 🎁 Result
  return { expanded: base ?? state.expanded, open, toggle };
}

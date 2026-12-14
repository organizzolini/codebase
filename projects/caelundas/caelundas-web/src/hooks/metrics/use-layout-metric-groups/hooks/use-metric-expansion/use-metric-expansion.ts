import { useCallback, useEffect, useMemo } from "react";

import { NONE_OPEN } from "../../use-layout-metric-groups.constants";

import { usePickedGroup } from "./hooks/use-picked-group/use-picked-group";

import type { MetricsData } from "../../../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";
import type {
  UseMetricExpansionOptions,
  UseMetricExpansionResult,
} from "./use-metric-expansion.types";

// 🧩 Hook

/**
 * Which groups a metric layout has open, shared with the table, and how it opens or closes one, naming it for the Group strip.
 */
export function useMetricExpansion(
  data: MetricsData | undefined,
  options: Readonly<UseMetricExpansionOptions>,
): UseMetricExpansionResult {
  const { describeMetricGroups, groupExpansion, rootsUntilTouched } = options;

  // 🪝 Hooks
  const { findPickedGroup } = usePickedGroup();
  const { dispatch, state } = groupExpansion.groups;

  // 🏗 Setup
  // Until someone opens or closes a group, the state holds the table's lazy first path, which a chart would draw as dozens of bars.
  const base = rootsUntilTouched && !state.touched ? NONE_OPEN : undefined;
  const tree = useMemo(() => data?.groups ?? [], [data]);
  const open = useCallback(
    (parent: string, id: string, color?: string): void => {
      const picked = findPickedGroup(tree, id, color);

      if (picked !== undefined) {
        dispatch({ base, ids: [parent, id], picked, type: "open" });
      }
    },
    [base, dispatch, findPickedGroup, tree],
  );
  const toggle = useCallback(
    (id: string, color?: string): void => {
      dispatch({
        base,
        id,
        picked: findPickedGroup(tree, id, color),
        type: "toggle",
      });
    },
    [base, dispatch, findPickedGroup, tree],
  );

  // 💪 Handlers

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

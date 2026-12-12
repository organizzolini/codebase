import { use, useEffect, useReducer } from "react";

import {
  INITIAL_TABLE_GROUPS,
  TableGroupsContext,
} from "../../../../../components/layouts/layout-database-table/components/table-groups-provider/table-groups-provider.constants";
import { useTableGroupsState } from "../../../../layout-database/use-table-groups-state/use-table-groups-state";
import { useMetricTree } from "../../../../params/use-metric-tree/use-metric-tree";
import { NONE_OPEN } from "../../use-metric-layout.constants";

import type {
  MetricGroup,
  MetricsData,
} from "../../../../../components/layouts/layout-database-metrics/layout-database-metrics.types";
import type { PickedGroup } from "../../../../../components/layouts/layout-database-table/components/table-groups-provider/table-groups-provider.types";
import type { UseMetricExpansionResult } from "./use-metric-expansion.types";

// 🧩 Hook

/**
 * Which groups a metric layout has open, shared with the table, and how it opens or closes one, naming it for the Group strip.
 */
export function useMetricExpansion(
  data: MetricsData | undefined,
  rootsUntilTouched: boolean,
): UseMetricExpansionResult {
  // 🪝 Hooks
  const { describeMetricGroups } = useMetricTree();
  const { reduceTableGroups } = useTableGroupsState();
  const shared = use(TableGroupsContext);
  const [own, dispatchOwn] = useReducer(
    reduceTableGroups,
    INITIAL_TABLE_GROUPS,
  );

  // 🏗 Setup
  const { dispatch, state } = shared.provided
    ? shared
    : { dispatch: dispatchOwn, state: own };
  // Until someone opens or closes a group, the state holds the table's lazy first path, which a chart would draw as dozens of bars.
  const base = rootsUntilTouched && !state.touched ? NONE_OPEN : undefined;
  const groups = data?.groups ?? [];

  // 💪 Handlers
  const open = (parent: string, id: string, color?: string): void => {
    const picked = toPickedGroup(groups, id, color);

    if (picked !== undefined) {
      dispatch({ base, ids: [parent, id], picked, type: "open" });
    }
  };
  const toggle = (id: string, color?: string): void => {
    dispatch({
      base,
      id,
      picked: toPickedGroup(groups, id, color),
      type: "toggle",
    });
  };

  // ♻️ Lifecycle
  useEffect(() => {
    // Only the table's groups are known to it until a tree arrives; one on the same ids leaves what is open as it is.
    if (data !== undefined) {
      dispatch({ ...describeMetricGroups(data.groups), type: "register" });
    }
  }, [data, dispatch]);

  // 🎁 Result
  return { expanded: base ?? state.expanded, open, toggle };
}

// 🔏 Private Functions

/**
 * A tree's group by id, named for the Group strip in a color; none when absent.
 */
function toPickedGroup(
  groups: readonly MetricGroup[],
  id: string,
  color: string | undefined,
): PickedGroup | undefined {
  const pending = [...groups];

  for (let node = pending.pop(); node !== undefined; node = pending.pop()) {
    if (node.id === id) {
      return { color, id, label: node.label };
    }

    pending.push(...(node.children ?? []));
  }

  return undefined;
}

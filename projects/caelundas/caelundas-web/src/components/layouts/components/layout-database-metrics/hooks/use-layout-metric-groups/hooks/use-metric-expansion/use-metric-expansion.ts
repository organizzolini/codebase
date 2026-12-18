import { useCallback } from "react";

import { usePickedGroup } from "./hooks/use-picked-group/use-picked-group";

import type { MetricGroup } from "../../../../../../../index-calendar/components/layout-groups-provider/hooks/use-kept-groups/events-api.types";
import type { UseLayoutOpenResult } from "../../../../../../../index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-open/use-layout-open.types";
import type { UseMetricExpansionResult } from "./use-metric-expansion.types";

// 🧩 Hook

/**
 * Which groups a metric layout has open, shared with the table, and how it opens or closes one, naming it for the Group strip.
 */
export function useMetricExpansion(
  tree: readonly MetricGroup[],
  shared: Pick<UseLayoutOpenResult, "dispatch" | "state">,
): UseMetricExpansionResult {
  // 🪝 Hooks
  const { findPickedGroup } = usePickedGroup();
  const { dispatch, state } = shared;

  // 🏗 Setup
  const open = useCallback(
    (parent: string, id: string, color?: string): void => {
      const picked = findPickedGroup(tree, id, color);

      if (picked !== undefined) {
        dispatch({ ids: [parent, id], picked, type: "open" });
      }
    },
    [dispatch, findPickedGroup, tree],
  );
  const toggle = useCallback(
    (id: string, color?: string): void => {
      dispatch({
        id,
        picked: findPickedGroup(tree, id, color),
        type: "toggle",
      });
    },
    [dispatch, findPickedGroup, tree],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { expanded: state.expanded, open, toggle };
}

import { usePickedGroup } from "./hooks/use-picked-group/use-picked-group";

import type { MetricGroup } from "../../../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";
import type { UseTableOpenResult } from "../../../../query/use-group-query/hooks/use-table-open/use-table-open.types";
import type { UseMetricExpansionResult } from "./use-metric-expansion.types";

// 🧩 Hook

/**
 * Which groups a metric layout has open, shared with the table, and how it opens or closes one, naming it for the Group strip.
 */
export function useMetricExpansion(
  tree: readonly MetricGroup[],
  shared: Pick<UseTableOpenResult, "dispatch" | "state">,
): UseMetricExpansionResult {
  // 🪝 Hooks
  const { findPickedGroup } = usePickedGroup();
  const { dispatch, state } = shared;

  // 🏗 Setup

  // 💪 Handlers
  const open = (parent: string, id: string, color?: string): void => {
    const picked = findPickedGroup(tree, id, color);

    if (picked !== undefined) {
      dispatch({ ids: [parent, id], picked, type: "open" });
    }
  };
  const toggle = (id: string, color?: string): void => {
    dispatch({ id, picked: findPickedGroup(tree, id, color), type: "toggle" });
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return { expanded: state.expanded, open, toggle };
}

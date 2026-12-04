import { useMemo } from "react";

import type { MetricGroup } from "../../../../../../../components/calendar-display/calendar-metrics/calendar-metrics.types";
import type { PickedGroup } from "../../../../../../../components/calendar-display/calendar-table/components/table-groups-provider/table-groups-provider.types";
import type { UsePickedGroupResult } from "./use-picked-group.types";

// 🧩 Hook

/**
 * Finds the group a pick opens.
 */
export function usePickedGroup(): UsePickedGroupResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** A tree's group, by id. */
    const toPickedGroup = (
      groups: readonly MetricGroup[],
      id: string,
      color: string | undefined,
    ): PickedGroup | undefined => {
      const pending = [...groups];

      for (let node = pending.pop(); node !== undefined; node = pending.pop()) {
        if (node.id === id) {
          return { color, id, label: node.label };
        }

        pending.push(...(node.children ?? []));
      }

      return undefined;
    };

    return { toPickedGroup };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}

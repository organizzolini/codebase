import { useCallback } from "react";

import type { PickedGroup } from "../../../../../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/use-layout-group-expansion.types";
import type { UsePickedGroupResult } from "./use-picked-group.types";

// 🧩 Hook

/**
 * Finds a group of a metrics tree by its id, as the Group strip is told of it.
 */
export function usePickedGroup(): UsePickedGroupResult {
  // 🪝 Hooks
  const findPickedGroup = useCallback<UsePickedGroupResult["findPickedGroup"]>(
    (groups, id, color) => {
      const pending = [...groups];
      let picked: PickedGroup | undefined;

      for (
        let node = pending.pop();
        node !== undefined && picked === undefined;
        node = pending.pop()
      ) {
        if (node.id === id) {
          picked = { color, id, label: node.label };
        } else {
          pending.push(...(node.children ?? []));
        }
      }

      return picked;
    },
    [],
  );

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { findPickedGroup };
}

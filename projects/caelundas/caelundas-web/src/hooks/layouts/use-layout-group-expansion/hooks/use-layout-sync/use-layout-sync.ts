import { countGroupLevels } from "../../../../../components/querying/query-bar/components/query-data/components/data-group-tree/calendar-group-store.utilities";
import { useGroupRegistration } from "../../../../query/use-group-query/hooks/use-group-registration/use-group-registration";

import { useExpandAllAnswer } from "./hooks/use-expand-all-answer/use-expand-all-answer";

import type { UseLayoutSyncProperties } from "./use-layout-sync.types";

// 🧩 Hook

/**
 * Keeps a layout's shared state in step with its levels: registers the groups it draws and answers Expand all.
 */
export function useLayoutSync(
  properties: Readonly<UseLayoutSyncProperties>,
): void {
  const { levels, open, query } = properties;

  // 🪝 Hooks
  useGroupRegistration({
    dispatch: open.dispatch,
    groups: levels.groups ?? [],
    query,
  });
  useExpandAllAnswer({
    expandAll: levels.expandAll,
    expansion: open.state.expansion,
    levelCount: countGroupLevels(query?.grouping),
    open: open.open,
  });

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle
}

import { countGroupLevels } from "../../../use-group-levels/hooks/use-group-level-store/calendar-group-store.utilities";

import { useExpandAllAnswer } from "./hooks/use-expand-all-answer/use-expand-all-answer";
import { useGroupRegistration } from "./hooks/use-group-registration/use-group-registration";

import type {
  UseLayoutSyncProperties,
  UseLayoutSyncResult,
} from "./use-layout-sync.types";

// 🧩 Hook

/**
 * Keeps a layout's shared state in step with its levels: registers the groups it draws and answers Expand all.
 */
export function useLayoutSync(
  properties: Readonly<UseLayoutSyncProperties>,
): UseLayoutSyncResult {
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
  // 🎁 Result
  return {};
}

import { useEffect } from "react";

import { TOP_LEVEL } from "../../../use-group-levels/use-group-levels.constants";
import { countGroupLevels } from "../../../use-group-levels/use-group-levels.utilities";

import { useExpandAllAnswer } from "./hooks/use-expand-all-answer/use-expand-all-answer";
import { useGroupRegistration } from "./hooks/use-group-registration/use-group-registration";

import type {
  UseLayoutSyncProperties,
  UseLayoutSyncResult,
} from "./use-layout-sync.types";

// 🧩 Hook

/**
 * Keeps a layout's shared state in step with its levels: registers loaded groups, answers Expand all, and reports the top level's page.
 */
export function useLayoutSync(
  properties: Readonly<UseLayoutSyncProperties>,
): UseLayoutSyncResult {
  const { levels, onPageChange, open, query } = properties;

  // 🪝 Hooks
  useGroupRegistration({
    dispatch: open.dispatch,
    groups: levels.groups ?? [],
    query,
  });
  useExpandAllAnswer({
    expandAll: levels.expandAll,
    expansion: open.state.expansion,
    levelCount: countGroupLevels(query.grouping),
    open: open.open,
  });

  // 🏗 Setup
  const topPage = levels.pages.get(TOP_LEVEL);

  // 💪 Handlers

  // ♻️ Lifecycle
  // The page strip lives in the toolbar, so the top level's pages are handed up to it.
  useEffect(() => {
    if (topPage !== undefined) {
      onPageChange?.(topPage);
    }
  }, [onPageChange, topPage]);

  // 🎁 Result
  return {};
}

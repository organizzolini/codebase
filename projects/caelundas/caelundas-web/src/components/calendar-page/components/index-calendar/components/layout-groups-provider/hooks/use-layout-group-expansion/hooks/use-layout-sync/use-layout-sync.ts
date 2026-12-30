import { useExpandAllAnswer } from "../use-expand-all-answer/use-expand-all-answer";
import { useGroupRegistration } from "../use-group-registration/use-group-registration";

import type {
  UseLayoutSyncProperties,
  UseLayoutSyncResult,
} from "./use-layout-sync.types";

// 🧩 Hook

/**
 * Keeps a layout's shared state in step with its facets: registers the groups it draws and answers Expand all.
 */
export function useLayoutSync(
  properties: Readonly<UseLayoutSyncProperties>,
): UseLayoutSyncResult {
  const { facets, open, query } = properties;

  // 🪝 Hooks
  useGroupRegistration({
    dispatch: open.dispatch,
    groups: facets.groups ?? [],
    query,
  });
  useExpandAllAnswer({
    expandAll: facets.expandAll,
    expansion: open.state.expansion,
    facetCount: query?.grouping?.facets.length ?? 0,
    open: open.open,
  });

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle
  // 🎁 Result
  return {};
}

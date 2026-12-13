import { useEffect } from "react";

import { TOP_LEVEL } from "../../../../query-data/use-group-levels/use-group-levels.constants";
import { countGroupLevels } from "../../../../query-data/use-group-levels/use-group-levels.utilities";
import { useGroupRegistration } from "../use-group-registration/use-group-registration";
import { useTableExpansion } from "../use-table-expansion/use-table-expansion";

import type { UseTableSyncProperties } from "./use-table-sync.types";

// 🧩 Hook

/**
 * Keeps what the table shares in step with its levels: the groups read are registered as loaded, an Expand all reads every level at once and opens what it brings in, and the page strip is told where the top level's page stands once it is read.
 */
export function useTableSync(
  properties: Readonly<UseTableSyncProperties>,
): void {
  const { levels, onPageChange, open, query } = properties;

  // 🪝 Hooks
  useGroupRegistration({
    dispatch: open.dispatch,
    groups: levels.groups ?? [],
    query,
  });
  useTableExpansion({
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
}

import { useEffect } from "react";

import { readOnLeaves, readOnLevels } from "./use-layout-paging.utilities";

import type { UseLayoutPagingProperties } from "./use-layout-paging.types";

// 🧩 Hook

/**
 * Reads on through every page of an open level and of an open leaf's events, so a layout draws all of them.
 */
export function useLayoutPaging(
  properties: Readonly<UseLayoutPagingProperties>,
): void {
  const { groups, loadMore, loadMoreEvents, open, pages } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle
  useEffect(() => {
    readOnLevels({ loadMore, open, pages });
    readOnLeaves({ groups, loadMoreEvents, open });
  }, [groups, loadMore, loadMoreEvents, open, pages]);

  // 🎁 Result
}

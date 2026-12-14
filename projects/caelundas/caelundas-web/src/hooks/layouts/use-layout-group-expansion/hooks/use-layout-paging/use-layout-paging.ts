import { useEffect } from "react";

import type { LoadedGroup } from "../../../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";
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

// 🔏 Private Functions

/**
 * Asks for the next page of each open group's events with pages left; a closed group, and what is beneath it, reads nothing.
 */
function readOnLeaves(
  reads: Readonly<
    Pick<UseLayoutPagingProperties, "groups" | "loadMoreEvents" | "open">
  >,
): void {
  const { groups, loadMoreEvents, open } = reads;
  // A loop rather than recursion keeps the call stack flat however deep the tree goes.
  const pending: LoadedGroup[] = [...(groups ?? [])];

  for (let group = pending.pop(); group !== undefined; group = pending.pop()) {
    const kept = group.events;

    if (open.has(group.id)) {
      if (kept !== null && kept.page.page < kept.page.count) {
        void loadMoreEvents(group.id);
      }

      pending.push(...(group.children ?? []));
    }
  }
}

/**
 * Asks for the next page of each open level, and of the top one, that has pages left.
 */
function readOnLevels(
  reads: Readonly<
    Pick<UseLayoutPagingProperties, "loadMore" | "open" | "pages">
  >,
): void {
  const { loadMore, open, pages } = reads;

  for (const [parent, level] of pages) {
    if (level.page < level.count && (parent === "" || open.has(parent))) {
      void loadMore(parent);
    }
  }
}

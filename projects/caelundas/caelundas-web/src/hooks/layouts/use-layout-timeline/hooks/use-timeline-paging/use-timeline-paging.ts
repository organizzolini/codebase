import { useEffect } from "react";

import type { LoadedGroup } from "../../../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";
import type { UseTimelinePagingProperties } from "./use-timeline-paging.types";

// 🧩 Hook

/**
 * Reads on through every page of an open level and of an open leaf's events, so the timeline draws all of them and not a first page; each read is the next page of the one before.
 */
export function useTimelinePaging(
  properties: Readonly<UseTimelinePagingProperties>,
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
 * Asks for the next page of the events of each open group that has pages left; a closed group draws nothing, so it reads nothing, nor does anything beneath it.
 */
function readOnLeaves(
  reads: Readonly<
    Pick<UseTimelinePagingProperties, "groups" | "loadMoreEvents" | "open">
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
    Pick<UseTimelinePagingProperties, "loadMore" | "open" | "pages">
  >,
): void {
  const { loadMore, open, pages } = reads;

  for (const [parent, level] of pages) {
    if (level.page < level.count && (parent === "" || open.has(parent))) {
      void loadMore(parent);
    }
  }
}

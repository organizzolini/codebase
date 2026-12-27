import { useEffect } from "react";

import { toGroupId } from "../../../../../calendar-providers/hooks/use-open-query/open-places.utilities";

import type { LoadedGroup } from "../../../../../../../../../calendar-frame/events-api.types";
import type {
  UseLayoutPagingProperties,
  UseLayoutPagingResult,
} from "./use-layout-paging.types";

// 🧩 Hook

/**
 * Reads on through every page of an open level and of an open leaf's events, so a layout draws all of them.
 */
export function useLayoutPaging(
  properties: Readonly<UseLayoutPagingProperties>,
): UseLayoutPagingResult {
  const { failed, groups, loadMore, loadMoreEvents, open, pages } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle
  useEffect(() => {
    readOnLevels({ failed, loadMore, open, pages });
    readOnLeaves({ failed, groups, loadMoreEvents, open });
  }, [failed, groups, loadMore, loadMoreEvents, open, pages]);

  // 🎁 Result
  return {};
}

// 🔏 Private Functions

/**
 * The ids a group's events have pages left under: its own, and one for each place that reads its own.
 */
function listUnfinished({ events, id, placeEvents }: LoadedGroup): string[] {
  const ids: string[] = [];

  for (const [place, kept] of [["", events] as const, ...(placeEvents ?? [])]) {
    if (kept !== null && kept.page.page < kept.page.count) {
      ids.push(`${place}${id}`);
    }
  }

  return ids;
}

/**
 * Asks for the next page of each open group's events with pages left; a closed group, and what is beneath it, reads nothing.
 */
function readOnLeaves(
  reads: Readonly<
    Pick<
      UseLayoutPagingProperties,
      "failed" | "groups" | "loadMoreEvents" | "open"
    >
  >,
): void {
  const { failed, groups, loadMoreEvents, open } = reads;
  const shown = new Set(Array.from(open, toGroupId));
  // A loop rather than recursion keeps the call stack flat however deep the tree goes.
  const pending: LoadedGroup[] = [...(groups ?? [])];

  for (let group = pending.pop(); group !== undefined; group = pending.pop()) {
    if (shown.has(group.id)) {
      for (const id of listUnfinished(group)) {
        // A read that failed waits for Retry.
        if (open.has(id) && !failed.has(id)) {
          loadMoreEvents(id);
        }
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
    Pick<UseLayoutPagingProperties, "failed" | "loadMore" | "open" | "pages">
  >,
): void {
  const { failed, loadMore, open, pages } = reads;
  const shown = new Set(Array.from(open, toGroupId));

  for (const [parent, level] of pages) {
    const isShown = parent === "" || shown.has(parent);

    if (level.page < level.count && isShown && !failed.has(parent)) {
      loadMore(parent);
    }
  }
}

import type { LoadedGroup } from "../../../../../../../../../calendar-frame/events-api.types";
import type { UseLayoutPagingProperties } from "./use-layout-paging.types";

// 🌎 Public Functions

/**
 * Asks for the next page of each open group's events with pages left; a closed group, and what is beneath it, reads nothing.
 */
export function readOnLeaves(
  reads: Readonly<
    Pick<
      UseLayoutPagingProperties,
      "failed" | "groups" | "loadMoreEvents" | "open"
    >
  >,
): void {
  const { failed, groups, loadMoreEvents, open } = reads;
  // A loop rather than recursion keeps the call stack flat however deep the tree goes.
  const pending: LoadedGroup[] = [...(groups ?? [])];

  for (let group = pending.pop(); group !== undefined; group = pending.pop()) {
    const kept = group.events;

    if (open.has(group.id)) {
      // A read that failed waits for Retry.
      if (
        kept !== null &&
        kept.page.page < kept.page.count &&
        !failed.has(group.id)
      ) {
        loadMoreEvents(group.id);
      }

      pending.push(...(group.children ?? []));
    }
  }
}

/**
 * Asks for the next page of each open level, and of the top one, that has pages left.
 */
export function readOnLevels(
  reads: Readonly<
    Pick<UseLayoutPagingProperties, "failed" | "loadMore" | "open" | "pages">
  >,
): void {
  const { failed, loadMore, open, pages } = reads;

  for (const [parent, level] of pages) {
    const isShown = parent === "" || open.has(parent);

    if (level.page < level.count && isShown && !failed.has(parent)) {
      loadMore(parent);
    }
  }
}

// 🔏 Private Functions

import { useCallback, useRef as useReference } from "react";

import { readOpened } from "../../use-group-levels.utilities";
import { useGroupLevelFailure } from "../use-group-level-failure/use-group-level-failure";
import { toParents } from "../use-group-level-store/calendar-group-store.utilities";
import { TOP_LEVEL } from "../use-group-level-store/calendar-group-tree.constants";

import type { GroupLevelReaders } from "../../use-group-levels.types";
import type { UseGroupLevelStoreResult } from "../use-group-level-store/use-group-level-store.types";
import type { UseGroupLevelActionsResult } from "./use-group-level-actions.types";

// 🧩 Hook

/**
 * Gives a layout its reads on demand: every level beneath a parent at once, and the next page of a level or events.
 */
export function useGroupLevelActions(
  held: Pick<UseGroupLevelStoreResult, "key" | "latest">,
  readers: GroupLevelReaders,
): UseGroupLevelActionsResult {
  // 🪝 Hooks
  const {
    clear,
    fail,
    failed,
    failure,
    forgetFailed,
    retry: retryFailed,
  } = useGroupLevelFailure(held);
  const reading = useReference(new Set<string>());

  // 🏗 Setup
  const { key, latest } = held;
  const { readEvents, readLevels, readOpen } = readers;

  // 💪 Handlers
  const readParents = useCallback(
    async (parents: readonly string[], depth: number, page: number) =>
      readParentsOf(
        { clear, fail, forgetFailed, latest, readLevels },
        { depth, page, parents },
      ),
    [clear, fail, forgetFailed, latest, readLevels],
  );

  const reopen = useCallback(
    async (options: Parameters<GroupLevelReaders["readOpen"]>[0]) =>
      readOpenOf({ clear, fail, forgetFailed, latest, readOpen }, options),
    [clear, fail, forgetFailed, latest, readOpen],
  );

  const expandAll = useCallback(
    async (parent: string, depth: number): Promise<string[]> =>
      readParents([parent], depth, 1),
    [readParents],
  );

  const loadMore = useCallback(
    async (parent: string): Promise<void> => {
      const level = latest.current.store.levels.get(parent);
      const at = latest.current.key;
      const asked = `${at}\n${parent}`;

      // One read of a level at a time: a second ask for the same page would answer the page after it.
      if (
        level === undefined ||
        level.page.page >= level.page.count ||
        reading.current.has(asked)
      ) {
        return;
      }

      reading.current.add(asked);
      forgetFailed(at, [parent]);

      try {
        await readLevels({
          depth: 1,
          page: level.page.page + 1,
          parents: toParents(parent),
        });
        clear(at, [parent]);
      } catch (error_) {
        fail(at, error_, { parents: [parent], read: { kind: "page" } });
      } finally {
        reading.current.delete(asked);
      }
    },
    [clear, fail, forgetFailed, latest, readLevels],
  );

  const loadMoreEvents = useCallback(
    async (parent: string): Promise<void> => {
      const kept = latest.current.store.events.get(parent);
      const at = latest.current.key;
      const asked = `${at}\nevents\n${parent}`;

      // One read of a group's events at a time, so a second ask does not read the same page twice.
      if (
        (kept !== undefined && kept.page.page >= kept.page.count) ||
        reading.current.has(asked)
      ) {
        return;
      }

      reading.current.add(asked);
      forgetFailed(at, [parent]);

      try {
        // A group whose first page failed has none kept, so its first is read again.
        await readEvents(parent, (kept?.page.page ?? 0) + 1);
        clear(at, [parent]);
      } catch (error_) {
        fail(at, error_, { parents: [parent], read: { kind: "events" } });
      } finally {
        reading.current.delete(asked);
      }
    },
    [clear, fail, forgetFailed, latest, readEvents],
  );

  const retry = useCallback(
    (): string[] =>
      retryFailed({ loadMore, loadMoreEvents, readOpen: reopen, readParents }),
    [loadMore, loadMoreEvents, readParents, retryFailed, reopen],
  );

  // ♻️ Lifecycle
  // 🎁 Result
  return {
    clear,
    error: failure?.key === key ? failure.error : null,
    expandAll,
    fail,
    failed,
    forgetFailed,
    loadMore,
    loadMoreEvents,
    retry,
  };
}

// 🔏 Private Functions

/**
 * Retries a failed open-group batch of parents and leaf events in one request.
 */
async function readOpenOf(
  deps: Readonly<
    Pick<GroupLevelReaders, "readOpen"> &
      Pick<UseGroupLevelActionsResult, "clear" | "fail" | "forgetFailed"> &
      Pick<UseGroupLevelStoreResult, "latest">
  >,
  read: Readonly<{
    events: readonly string[];
    parents: readonly string[];
  }>,
): Promise<void> {
  const { clear, fail, forgetFailed, latest, readOpen } = deps;
  const asked = latest.current.key;
  const allIds = [...read.parents, ...read.events];

  forgetFailed(asked, allIds);

  try {
    await readOpen(read);
    clear(asked, allIds);
  } catch (error_) {
    fail(asked, error_, {
      parents: allIds,
      read: { events: read.events, kind: "open", parents: read.parents },
    });
  }
}

/**
 * Reads every parent named in one request, at one depth and page; a failure names them all.
 */
async function readParentsOf(
  deps: Readonly<
    Pick<GroupLevelReaders, "readLevels"> &
      Pick<UseGroupLevelActionsResult, "clear" | "fail" | "forgetFailed"> &
      Pick<UseGroupLevelStoreResult, "latest">
  >,
  read: Readonly<{ depth: number; page: number; parents: readonly string[] }>,
): Promise<string[]> {
  const { clear, fail, forgetFailed, latest, readLevels } = deps;
  const { depth, page, parents } = read;
  const asked = latest.current.key;

  forgetFailed(asked, parents);

  try {
    const opened = readOpened(
      await readLevels({
        depth,
        page,
        parents: parents.filter((parent) => parent !== TOP_LEVEL),
      }),
    );

    clear(asked, parents);

    return opened;
  } catch (error_) {
    fail(asked, error_, {
      parents,
      read: { depth, kind: "levels", page },
    });

    return [];
  }
}

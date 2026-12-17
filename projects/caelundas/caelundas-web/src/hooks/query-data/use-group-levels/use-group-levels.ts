import { useCallback, useMemo } from "react";

import { DEFAULT_PAGE_SIZE } from "../../../components/querying/query-bar/components/page-strip/page-strip.constants";
import { findEventPage } from "../../../components/querying/query-bar/components/query-data/components/data-api/events-api.utilities";
import { findGroupPages } from "../../../components/querying/query-bar/components/query-data/components/data-api/group-pages-api.utilities";

import { useGroupLevelActions } from "./hooks/use-group-level-actions/use-group-level-actions";
import { useGroupLevelStore } from "./hooks/use-group-level-store/use-group-level-store";
import { useOpenGroupLoader } from "./hooks/use-open-group-loader/use-open-group-loader";
import { usePruneOpenGroups } from "./hooks/use-prune-open-groups/use-prune-open-groups";
import { TOP_LEVEL } from "./use-group-levels.constants";
import {
  keepEvents,
  keepPages,
  toLoadedGroups,
  toPages,
} from "./use-group-levels.utilities";

import type { GroupPageRead } from "../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";
import type { GroupTree } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-groups.types";
import type {
  GroupLevelReaders,
  UseGroupLevelsResult,
} from "./use-group-levels.types";

// 🧩 Hook

/**
 * Draws the loader's tree, reading a level when a group opens; ids no level holds go to `onOpenChange`. A new `tree` identity starts over.
 */
export function useGroupLevels(
  tree: GroupTree | null,
  open: ReadonlySet<string>,
  onOpenChange?: (open: string[]) => void,
): UseGroupLevelsResult {
  // 🪝 Hooks
  const held = useGroupLevelStore(tree, open, onOpenChange);
  const { pruneOpenGroups } = usePruneOpenGroups(held);

  // 🏗 Setup
  const { latest, setKept, store } = held;
  const { groups, pages } = useMemo(
    () => ({ groups: toLoadedGroups(store, TOP_LEVEL), pages: toPages(store) }),
    [store],
  );

  // 💪 Handlers
  /**
   * Keeps pages that arrived and drops open ids they no longer hold.
   */
  const readLevels = useCallback(
    async (
      options: Readonly<{ depth: number; page: number; parents: string[] }>,
    ): Promise<GroupPageRead[]> => {
      const { key, tree: asked } = latest.current;

      if (asked === null) {
        return [];
      }

      try {
        const answered = await findGroupPages(asked.query, {
          depth: options.depth,
          extras: asked.query.extras,
          page: {
            limit: asked.query.pageSize ?? DEFAULT_PAGE_SIZE,
            page: options.page,
          },
          parents: options.parents,
        });

        if (latest.current.key === key) {
          setKept((previous) => keepPages(previous, asked, answered));
          pruneOpenGroups(answered);
        }

        return answered;
      } catch (error) {
        // A failure of a tree already left is not this one's.
        if (latest.current.key !== key) {
          return [];
        }

        throw error;
      }
    },
    [latest, pruneOpenGroups, setKept],
  );

  /**
   * Keeps one page of a group's events.
   */
  const readEvents = useCallback(
    async (parent: string, page = 1): Promise<void> => {
      const { key, tree: asked } = latest.current;

      if (asked === null) {
        return;
      }

      try {
        const read = await findEventPage({
          ...asked.query,
          page: { limit: asked.query.pageSize ?? DEFAULT_PAGE_SIZE, page },
          parent,
        });

        if (latest.current.key === key) {
          setKept((previous) => keepEvents(previous, asked, { parent, read }));
        }
      } catch (error) {
        if (latest.current.key === key) {
          throw error;
        }
      }
    },
    [latest, setKept],
  );

  const readers = useMemo<GroupLevelReaders>(
    () => ({ readEvents, readLevels }),
    [readEvents, readLevels],
  );
  const { clear, error, expandAll, fail, loadMore, loadMoreEvents, retry } =
    useGroupLevelActions(held, readers);

  // ♻️ Lifecycle
  useOpenGroupLoader({ clear, fail, held, pruneOpenGroups, readers });

  // 🎁 Result
  return {
    error,
    expandAll,
    groups,
    loadMore,
    loadMoreEvents,
    pages,
    retry,
  };
}

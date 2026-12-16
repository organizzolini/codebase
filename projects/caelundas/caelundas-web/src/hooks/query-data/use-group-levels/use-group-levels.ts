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
  applyEvents,
  applyPages,
  toLoadedGroups,
  toPages,
} from "./use-group-levels.utilities";

import type { GroupPageRead } from "../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";
import type {
  GroupLevelReaders,
  GroupLevelsQuery,
  UseGroupLevelsResult,
} from "./use-group-levels.types";

// 🧩 Hook

/**
 * Loads the group tree a level at a time; a changed query reads again, and open ids no level holds go to `onOpenChange`.
 */
export function useGroupLevels(
  query: GroupLevelsQuery,
  open: ReadonlySet<string>,
  onOpenChange?: (open: string[]) => void,
): UseGroupLevelsResult {
  // 🪝 Hooks
  const held = useGroupLevelStore(query, open, onOpenChange);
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
      const { key, query: asked } = latest.current;
      try {
        const answered = await findGroupPages(asked, {
          depth: options.depth,
          extras: asked.extras,
          page: {
            limit: asked.pageSize ?? DEFAULT_PAGE_SIZE,
            page: options.page,
          },
          parents: options.parents,
        });

        if (latest.current.key === key) {
          setKept((previous) => applyPages(previous, key, answered));
          pruneOpenGroups(answered);
        }

        return answered;
      } catch (error) {
        // A failure of a query already left is not this one's.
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
      const { key, query: asked } = latest.current;
      try {
        const read = await findEventPage({
          ...asked,
          page: { limit: asked.pageSize ?? DEFAULT_PAGE_SIZE, page },
          parent,
        });

        if (latest.current.key === key) {
          setKept((previous) => applyEvents(previous, key, { parent, read }));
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
  useOpenGroupLoader({ clear, fail, held, readers });

  // 🎁 Result
  return {
    error,
    expandAll,
    groups,
    isLoading: query.disabled !== true && groups === null && error === null,
    loadMore,
    loadMoreEvents,
    pages,
    retry,
  };
}

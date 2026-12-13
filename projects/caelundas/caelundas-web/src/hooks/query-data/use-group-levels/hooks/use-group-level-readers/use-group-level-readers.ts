import { useCallback, useMemo } from "react";

import { DEFAULT_PAGE_SIZE } from "../../../../../components/querying/query-bar/components/page-strip/page-strip.constants";
import { findEventPage } from "../../../../../components/querying/query-bar/components/query-data/components/data-api/events-api.utilities";
import { findGroupPages } from "../../../../../components/querying/query-bar/components/query-data/components/data-api/group-pages-api.utilities";
import { applyEvents, applyPages } from "../../use-group-levels.utilities";

import type { GroupPageRead } from "../../../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";
import type { UseGroupLevelStoreResult } from "../use-group-level-store/use-group-level-store.types";
import type { UsePruneOpenGroupsResult } from "../use-prune-open-groups/use-prune-open-groups.types";
import type { UseGroupLevelReadersResult } from "./use-group-level-readers.types";

// 🧩 Hook

/**
 * Reads levels and events from the API into what the levels keep, unless the query has changed since the read began.
 */
export function useGroupLevelReaders(
  held: Pick<UseGroupLevelStoreResult, "latest" | "setKept">,
  pruneOpenGroups: UsePruneOpenGroupsResult["pruneOpenGroups"],
): UseGroupLevelReadersResult {
  // 🪝 Hooks

  // 🏗 Setup
  const { latest, setKept } = held;

  // 💪 Handlers
  /**
   * Keeps pages that arrived and drops the open ids they no longer hold.
   */
  const readLevels = useCallback(
    async (
      options: Readonly<{ depth: number; page: number; parents: string[] }>,
    ): Promise<GroupPageRead[]> => {
      const { key, query } = latest.current;
      try {
        const pages = await findGroupPages(query, {
          depth: options.depth,
          extras: query.extras,
          page: {
            limit: query.pageSize ?? DEFAULT_PAGE_SIZE,
            page: options.page,
          },
          parents: options.parents,
        });

        if (latest.current.key === key) {
          setKept((previous) => applyPages(previous, key, pages));
          pruneOpenGroups(pages);
        }

        return pages;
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
   * Keeps one group's first page of events.
   */
  const readEvents = useCallback(
    async (parent: string): Promise<void> => {
      const { key, query } = latest.current;
      try {
        const read = await findEventPage({
          ...query,
          page: { limit: query.pageSize ?? DEFAULT_PAGE_SIZE, page: 1 },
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

  // ♻️ Lifecycle

  // 🎁 Result
  return useMemo(() => ({ readEvents, readLevels }), [readEvents, readLevels]);
}

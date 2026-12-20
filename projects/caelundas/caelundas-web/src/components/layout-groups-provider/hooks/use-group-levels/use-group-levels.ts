import { useCallback, useMemo } from "react";

import { useGroupLevelActions } from "./hooks/use-group-level-actions/use-group-level-actions";
import { TOP_LEVEL } from "./hooks/use-group-level-store/calendar-group-tree.constants";
import { useGroupLevelStore } from "./hooks/use-group-level-store/use-group-level-store";
import { toGroupPagesOptions } from "./hooks/use-open-group-loader/calendar-group-reads.utilities";
import {
  findGroupPages,
  readGroupBatch,
} from "./hooks/use-open-group-loader/group-pages-api.utilities";
import { useOpenGroupLoader } from "./hooks/use-open-group-loader/use-open-group-loader";
import { usePruneOpenGroups } from "./hooks/use-prune-open-groups/use-prune-open-groups";
import {
  keepBatch,
  keepEvents,
  keepPages,
  toLoadedGroups,
  toPages,
} from "./use-group-levels.utilities";

import type { GroupPageRead } from "./events-api.types";
import type { GroupTree } from "./hooks/use-group-level-store/calendar-group-tree.types";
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
  const readLevels = useCallback(
    async (
      options: Readonly<{ depth: number; page: number; parents: string[] }>,
    ): Promise<GroupPageRead[]> => {
      const { key, tree: asked } = latest.current;

      if (asked === null) {
        return [];
      }

      try {
        const answered = await findGroupPages(
          asked.query,
          toGroupPagesOptions(asked.query, options),
        );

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

  const readEvents = useCallback(
    async (parent: string, page = 1): Promise<void> => {
      const { key, tree: asked } = latest.current;

      if (asked === null) {
        return;
      }

      try {
        const { events } = await readGroupBatch(asked.query, {
          events: [{ page, parent }],
          levels: [],
        });

        if (latest.current.key === key && events[0] !== undefined) {
          const [entry] = events;

          setKept((previous) => keepEvents(previous, asked, entry));
        }
      } catch (error) {
        if (latest.current.key === key) {
          throw error;
        }
      }
    },
    [latest, setKept],
  );

  const readOpen = useCallback(
    async (
      options: Readonly<{
        events: readonly string[];
        parents: readonly string[];
      }>,
    ): Promise<void> => {
      const { key, tree: asked } = latest.current;

      if (asked === null) {
        return;
      }

      try {
        const batch = await readGroupBatch(asked.query, {
          events: options.events.map((parent) => ({ page: 1, parent })),
          levels: options.parents.map((parent) => ({ page: 1, parent })),
        });

        if (latest.current.key === key) {
          setKept((previous) => keepBatch(previous, asked, batch));
          if (batch.levels.length > 0) {
            pruneOpenGroups(batch.levels);
          }
        }
      } catch (error) {
        if (latest.current.key === key) {
          throw error;
        }
      }
    },
    [latest, pruneOpenGroups, setKept],
  );

  const readers: GroupLevelReaders = { readEvents, readLevels, readOpen };
  const { clear, error, expandAll, fail, loadMore, loadMoreEvents, retry } =
    useGroupLevelActions(held, readers);

  // ♻️ Lifecycle
  useOpenGroupLoader({ clear, fail, held, pruneOpenGroups, readers });

  // 🎁 Result
  return { error, expandAll, groups, loadMore, loadMoreEvents, pages, retry };
}

import { useCallback, useMemo } from "react";

import { useExpandAllRead } from "./hooks/use-expand-all-read/use-expand-all-read";
import { TOP_LEVEL } from "./hooks/use-group-level-store/calendar-group-tree.constants";
import { useGroupLevelStore } from "./hooks/use-group-level-store/use-group-level-store";
import { useLoadedLevels } from "./hooks/use-loaded-levels/use-loaded-levels";
import { useOpenGroupReads } from "./hooks/use-open-group-reads/use-open-group-reads";

import type { GroupTree } from "./hooks/use-group-level-store/calendar-group-tree.types";
import type { UseGroupLevelsResult } from "./use-group-levels.types";

// 🧩 Hook

/**
 * Draws the load's tree with the queries of its open groups; ids no level holds go to `onOpenChange`.
 */
export function useGroupLevels(
  tree: GroupTree | null,
  open: ReadonlySet<string>,
  onOpenChange?: (open: string[]) => void,
): UseGroupLevelsResult {
  // 🪝 Hooks
  const { toLoadedGroups, toPages } = useLoadedLevels();
  const reads = useOpenGroupReads(tree, open);
  const expansion = useExpandAllRead(tree, reads.want);
  const { store } = useGroupLevelStore(tree, reads.reads, {
    onOpenChange,
    open,
  });

  // 🏗 Setup
  const { groups, pages } = useMemo(
    () => ({ groups: toLoadedGroups(store, TOP_LEVEL), pages: toPages(store) }),
    [store, toLoadedGroups, toPages],
  );

  // 💪 Handlers
  const { want } = reads;
  const loadMore = useCallback(
    (parent: string): void => {
      const level = store.levels.get(parent);

      if (level !== undefined && level.page.page < level.page.count) {
        want(parent, { isEvents: false, page: level.page.page + 1 });
      }
    },
    [store, want],
  );

  const loadMoreEvents = useCallback(
    (parent: string): void => {
      const kept = store.events.get(parent);

      // A group whose first page failed has none kept, so its first is read again.
      if (kept === undefined || kept.page.page < kept.page.count) {
        want(parent, { isEvents: true, page: (kept?.page.page ?? 0) + 1 });
      }
    },
    [store, want],
  );

  const retry = useCallback((): void => {
    reads.retry();
    expansion.retry();
  }, [expansion, reads]);

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    error: reads.error ?? expansion.error,
    expandAll: expansion.expandAll,
    failed: reads.failed,
    groups: tree === null ? null : groups,
    loadMore,
    loadMoreEvents,
    pages,
    retry,
  };
}

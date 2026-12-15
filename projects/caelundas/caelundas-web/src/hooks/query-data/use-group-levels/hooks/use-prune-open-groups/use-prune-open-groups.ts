import { useCallback, useMemo } from "react";

import { pruneOpenChildren } from "../../../../../components/querying/query-bar/components/query-data/components/data-search/open-groups.utilities";

import type { GroupPageRead } from "../../../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";
import type { UseGroupLevelStoreResult } from "../use-group-level-store/use-group-level-store.types";
import type { UsePruneOpenGroupsResult } from "./use-prune-open-groups.types";

// 🧩 Hook

/**
 * Drops the open ids a loaded level no longer holds; a level with unread pages keeps its ids, which may sit on those pages.
 */
export function usePruneOpenGroups(
  held: Pick<UseGroupLevelStoreResult, "latest">,
): UsePruneOpenGroupsResult {
  // 🪝 Hooks

  // 🏗 Setup
  const { latest } = held;

  // 💪 Handlers
  const pruneOpenGroups = useCallback(
    (pages: readonly GroupPageRead[]): void => {
      let kept = latest.current.open;

      for (const read of pages) {
        if (read.page.total === read.nodes.length) {
          kept = pruneOpenChildren(
            kept,
            read.parent,
            read.nodes.map((node) => node.id),
          );
        }
      }

      if (kept.length !== latest.current.open.length) {
        // Answers arrive apart: the next prunes what this one left, until the caller's own open ids catch up.
        latest.current.open = kept;
        latest.current.onOpenChange?.(kept);
      }
    },
    [latest],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return useMemo(() => ({ pruneOpenGroups }), [pruneOpenGroups]);
}

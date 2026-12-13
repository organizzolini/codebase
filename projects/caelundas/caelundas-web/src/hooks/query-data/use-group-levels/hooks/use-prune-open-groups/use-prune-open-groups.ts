import { useCallback, useMemo } from "react";

import { pruneOpenChildren } from "../../../../query/use-open-query/use-open-query.utilities";

import type { GroupPageRead } from "../../../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";
import type { UseGroupLevelStoreResult } from "../use-group-level-store/use-group-level-store.types";
import type { UsePruneOpenGroupsResult } from "./use-prune-open-groups.types";

// 🧩 Hook

/**
 * Drops the open ids a loaded level no longer holds: a parent's page that shows every group it has names its children, and the ids beneath it that are not among them go. A level with pages unread keeps its ids, as they may be on a page not read.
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

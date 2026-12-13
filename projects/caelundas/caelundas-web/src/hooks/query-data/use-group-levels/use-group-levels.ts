import { useMemo } from "react";

import { useGroupLevelActions } from "./hooks/use-group-level-actions/use-group-level-actions";
import { useGroupLevelReaders } from "./hooks/use-group-level-readers/use-group-level-readers";
import { useGroupLevelStore } from "./hooks/use-group-level-store/use-group-level-store";
import { useOpenGroupLoader } from "./hooks/use-open-group-loader/use-open-group-loader";
import { usePruneOpenGroups } from "./hooks/use-prune-open-groups/use-prune-open-groups";
import { TOP_LEVEL } from "./use-group-levels.constants";
import { toLoadedGroups, toPages } from "./use-group-levels.utilities";

import type {
  GroupLevelsQuery,
  UseGroupLevelsResult,
} from "./use-group-levels.types";

// 🧩 Hook

/**
 * Loads the group tree one level at a time, keeping each level by its parent: the top level and each open group's children on load, one more level for each group opened after, and every level beneath a parent in one request on expand-all. A changed query reads again; open ids the loaded levels no longer hold are handed to `onOpenChange` without them.
 */
export function useGroupLevels(
  query: GroupLevelsQuery,
  open: ReadonlySet<string>,
  onOpenChange?: (open: string[]) => void,
): UseGroupLevelsResult {
  // 🪝 Hooks
  const held = useGroupLevelStore(query, open, onOpenChange);
  const { pruneOpenGroups } = usePruneOpenGroups(held);
  const readers = useGroupLevelReaders(held, pruneOpenGroups);
  const { error, expandAll, fail, loadMore } = useGroupLevelActions(
    held,
    readers.readLevels,
  );

  // 🏗 Setup
  const { store } = held;
  const groups = useMemo(() => toLoadedGroups(store, TOP_LEVEL), [store]);
  const pages = useMemo(() => toPages(store), [store]);

  // 💪 Handlers

  // ♻️ Lifecycle
  useOpenGroupLoader({ fail, held, readers });

  // 🎁 Result
  return {
    error,
    expandAll,
    groups,
    isLoading: groups === null && error === null,
    loadMore,
    pages,
  };
}

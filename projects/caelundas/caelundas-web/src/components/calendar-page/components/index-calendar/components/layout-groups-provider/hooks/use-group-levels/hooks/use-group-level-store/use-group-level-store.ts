import { useEffect, useEffectEvent, useMemo } from "react";

import { useLevelMerging } from "../use-level-merging/use-level-merging";

import { emptyStore, mergeEvents } from "./calendar-group-store.utilities";

import type { GroupBatchRead } from "../../../../../../../../../calendar-frame/events-api.types";
import type { GroupLevelsStore, GroupTree } from "./calendar-group-tree.types";
import type {
  GroupLevelPruning,
  UseGroupLevelStoreResult,
} from "./use-group-level-store.types";

// 🧩 Hook

/**
 * The load's tree with the pages read since; open ids no level holds are dropped.
 */
export function useGroupLevelStore(
  tree: GroupTree | null,
  reads: readonly GroupBatchRead[],
  { onOpenChange, open }: Readonly<GroupLevelPruning>,
): UseGroupLevelStoreResult {
  // 🪝 Hooks
  const { mergeLevels, pruneOpenIds } = useLevelMerging();
  const store = useMemo((): GroupLevelsStore => {
    // Every level first, so the events a level brings never replace a later page of them.
    let next = mergeLevels(tree?.store ?? emptyStore(""), reads);

    for (const { events } of reads) {
      for (const entry of events) {
        next = mergeEvents(next, entry);
      }
    }

    return next;
  }, [mergeLevels, reads, tree]);

  // 🏗 Setup
  const kept = pruneOpenIds(open, store.levels);

  // 💪 Handlers

  // ♻️ Lifecycle
  // Once for each tree and each answer: the levels are what says an id is gone.
  const prune = useEffectEvent((): void => {
    if (kept.length !== open.size) {
      onOpenChange?.(kept);
    }
  });

  useEffect(() => {
    prune();
  }, [store]);

  // 🎁 Result
  return { store };
}

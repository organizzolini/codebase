import { useEffect, useEffectEvent, useMemo } from "react";

import { useFacetMerging } from "../use-facet-merging/use-facet-merging";

import { emptyStore, mergeEvents } from "./calendar-group-store.utilities";

import type { GroupBatchRead } from "../../../../../../../../../calendar-frame/events-api.types";
import type { GroupFacetsStore, GroupTree } from "./calendar-group-tree.types";
import type {
  GroupFacetPruning,
  UseGroupFacetStoreResult,
} from "./use-group-facet-store.types";

// 🧩 Hook

/**
 * The load's tree with the pages read since; open ids no facet holds are dropped.
 */
export function useGroupFacetStore(
  tree: GroupTree | null,
  reads: readonly GroupBatchRead[],
  { onOpenChange, open }: Readonly<GroupFacetPruning>,
): UseGroupFacetStoreResult {
  // 🪝 Hooks
  const { mergeFacets, pruneOpenIds } = useFacetMerging();
  const store = useMemo((): GroupFacetsStore => {
    // Every facet first, so the events a facet brings never replace a later page of them.
    let next = mergeFacets(tree?.store ?? emptyStore(""), reads);

    for (const { events } of reads) {
      for (const entry of events) {
        next = mergeEvents(next, entry);
      }
    }

    return next;
  }, [mergeFacets, reads, tree]);

  // 🏗 Setup
  const kept = pruneOpenIds(open, store.facets);

  // 💪 Handlers

  // ♻️ Lifecycle
  // Once for each tree and each answer: the facets are what says an id is gone.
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

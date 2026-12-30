import { parentOfGroupId } from "../../../../../calendar-providers/hooks/use-open-query/open-groups.utilities";
import { toGroupId } from "../../../../../calendar-providers/hooks/use-open-query/open-places.utilities";
import { mergePages } from "../use-group-facet-store/calendar-group-store.utilities";

import type { GroupBatchRead } from "../../../../../../../../../calendar-frame/events-api.types";
import type { GroupFacetsStore } from "../use-group-facet-store/calendar-group-tree.types";
import type { UseFacetMergingResult } from "./use-facet-merging.types";

// 🧩 Hook

/**
 * Joins the facets read, and drops the open ids a complete facet lacks.
 */
export function useFacetMerging(): UseFacetMergingResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { mergeFacets, pruneOpenIds };
}

// 🔏 Private Functions

/**
 * The store with the facets of every read made since added.
 */
function mergeFacets(
  store: GroupFacetsStore,
  reads: readonly Pick<GroupBatchRead, "facets">[],
): GroupFacetsStore {
  let next = store;

  for (const { facets } of reads) {
    next = mergePages(next, facets);
  }

  return next;
}

/**
 * The open ids once a parent's page has loaded: those under it that its loaded children lack are dropped, in every place.
 */
function pruneOpenChildren(
  ids: readonly string[],
  parentId: string,
  childIds: readonly string[],
): string[] {
  const children = new Set(childIds);
  const kept: string[] = [];

  // A loop rather than a callback keeps the call stacks shallow.
  for (const id of ids) {
    const groupId = toGroupId(id);

    if (parentOfGroupId(groupId) !== parentId || children.has(groupId)) {
      kept.push(id);
    }
  }

  return kept;
}

/** The open ids a complete facet still holds; a facet with unread pages keeps its ids, which may sit on those. */
function pruneOpenIds(
  open: ReadonlySet<string>,
  facets: GroupFacetsStore["facets"],
): string[] {
  let kept = [...open];

  for (const [parent, facet] of facets) {
    if (facet.page.total === facet.nodes.length) {
      kept = pruneOpenChildren(
        kept,
        parent,
        facet.nodes.map((node) => node.id),
      );
    }
  }

  return kept;
}

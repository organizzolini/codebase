import type { GroupBatchRead } from "../../../../../../../../../calendar-frame/events-api.types";
import type { GroupFacetsStore } from "../use-group-facet-store/calendar-group-tree.types";

// 🏷️ Types

/**
 * What facetMerging gives.
 */
export interface UseFacetMergingResult {
  /**
   * The store with the facets of every read since added.
   */
  mergeFacets: (
    store: GroupFacetsStore,
    reads: readonly Pick<GroupBatchRead, "facets">[],
  ) => GroupFacetsStore;
  /**
   * The open ids a complete facet still holds.
   */
  pruneOpenIds: (
    open: ReadonlySet<string>,
    facets: GroupFacetsStore["facets"],
  ) => string[];
}

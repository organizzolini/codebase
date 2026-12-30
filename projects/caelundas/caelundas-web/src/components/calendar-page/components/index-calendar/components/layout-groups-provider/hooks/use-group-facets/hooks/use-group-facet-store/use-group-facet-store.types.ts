import type { GroupFacetsStore } from "./calendar-group-tree.types";

// 🏷️ Types

/**
 * The open ids, and where those still held go.
 */
export interface GroupFacetPruning {
  onOpenChange: ((open: string[]) => void) | undefined;
  open: ReadonlySet<string>;
}

/**
 * What the group facets hold.
 */
export interface UseGroupFacetStoreResult {
  /** The load's tree with the pages read since. */
  store: GroupFacetsStore;
}

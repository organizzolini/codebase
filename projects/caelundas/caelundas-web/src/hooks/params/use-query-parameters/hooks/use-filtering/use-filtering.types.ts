import type { EventFilterQuery } from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";

// 🏷️ Types

/**
 * The link's filter, the tree edited, and their handlers.
 */
export interface UseFilteringResult {
  filter: EventFilterQuery | undefined;
  handleFilterChange: (filter: EventFilterQuery) => void;
  handleQueryChange: (next: EventFilterQuery) => void;
  /** Replaces the tree with a view's and writes it to the link. */
  handleTreeViewSelect: (next: EventFilterQuery) => void;
  /** The tree being edited, which the link catches up with. */
  query: EventFilterQuery;
}

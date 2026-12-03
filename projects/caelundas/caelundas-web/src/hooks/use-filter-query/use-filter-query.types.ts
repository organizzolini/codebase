import type { EventFilterQuery } from "../../components/query-bar/filter-strip/components/event-filter-model/event-filters.types";

// 🏷️ Types

/**
 * The filter tree, and its edit and view handlers.
 */
export interface UseFilterQueryResult {
  /**
   * Replaces the whole tree with a view's, and writes it to the link.
   */
  handlePresetSelect: (next: EventFilterQuery) => void;
  handleQueryChange: (next: EventFilterQuery) => void;
  query: EventFilterQuery;
}

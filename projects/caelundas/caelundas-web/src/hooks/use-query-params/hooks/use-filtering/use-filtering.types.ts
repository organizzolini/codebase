import type { EventFilterQuery } from "../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";

// 🏷️ Types

/**
 * The link's filter, and the handler that writes it.
 */
export interface UseFilteringResult {
  filter: EventFilterQuery | undefined;
  handleFilterChange: (filter: EventFilterQuery) => void;
}

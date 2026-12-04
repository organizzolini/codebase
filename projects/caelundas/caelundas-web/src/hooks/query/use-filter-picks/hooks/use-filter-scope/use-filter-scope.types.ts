import type { EventFilterQuery } from "../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.types";

// 🏷️ Types

/**
 * Scopes a filter to the rules that pick a tag.
 */
export interface UseFilterScopeResult {
  /**
   * The menu's rules ANDed in one filter.
   */
  scopeFilter: (filter: Readonly<EventFilterQuery>) => EventFilterQuery;
  // TODO: Declare what the hook returns.
}

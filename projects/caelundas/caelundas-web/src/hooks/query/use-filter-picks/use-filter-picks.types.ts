import type { EventQueryPick } from "../../../components/calendar-events/event-query-menu/event-query-menu.types";
import type { EventFilterQuery } from "../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.types";

// 🏷️ Types

/**
 * Tells whether a pick is on, and toggles it in a filter.
 */
export interface UseFilterPicksResult {
  /**
   * Whether the filter already holds the pick: the value in the field's rule.
   */
  isPickOn: (
    filter: Readonly<EventFilterQuery>,
    pick: Readonly<EventQueryPick>,
  ) => boolean;
  /**
   * The filter with a pick added, or removed when on: values join the field's rule.
   */
  togglePick: (
    query: Readonly<EventFilterQuery>,
    pick: Readonly<EventQueryPick>,
  ) => EventFilterQuery;
  // TODO: Declare what the hook returns.
}

import type { EventFilterQuery } from "../../../../../../../../../query-bar/components/filter-strip/hooks/use-filter-query/event-filters.types";
import type { EventQueryPick } from "../../../../event-menu.types";

// 🏷️ Types

/**
 * What event query filter rules gives.
 */
export interface UseEventQueryFilterRulesResult {
  /**
   * Whether the filter already holds the pick: the value.
   */
  isPickOn: (
    filter: Readonly<EventFilterQuery>,
    pick: Readonly<EventQueryPick>,
  ) => boolean;
  /**
   * The menu's rules ANDed in one filter, an OR of several.
   */
  scopeFilter: (filter: Readonly<EventFilterQuery>) => EventFilterQuery;
  /**
   * The filter with a pick added, or removed when on: values.
   */
  togglePick: (
    query: Readonly<EventFilterQuery>,
    pick: Readonly<EventQueryPick>,
  ) => EventFilterQuery;
}

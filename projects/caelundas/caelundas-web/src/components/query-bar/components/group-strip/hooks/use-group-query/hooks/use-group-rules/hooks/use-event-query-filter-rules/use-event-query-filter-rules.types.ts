import type { EventQueryPick } from "../../../../../../../../../calendar-page/components/index-calendar/components/event-menu/event-menu.types";
import type { EventFilterQuery } from "../../../../../../../filter-strip/hooks/use-filter-query/event-filters.types";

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

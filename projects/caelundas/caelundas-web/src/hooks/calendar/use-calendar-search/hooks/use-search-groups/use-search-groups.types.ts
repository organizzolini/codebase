import type { EventFilterQuery } from "../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.types";
import type {
  EventGroupField,
  EventGrouping,
} from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { CalendarSearch } from "../../calendar-search.types";

// 🏷️ Types

/**
 * Syncs the grouping and filter in the link.
 */
export interface UseSearchGroupsResult {
  /**
   * The filter with a rule per Group-picked tag root: updated.
   */
  applyGroupRules: (
    filter: Readonly<EventFilterQuery>,
    grouping: EventGrouping,
    fields: readonly EventGroupField[],
  ) => EventFilterQuery;
  /**
   * The grouping after a filter change: owned levels take their rule's tags.
   */
  syncGroupingFromFilter: (
    change: Readonly<{ next: EventFilterQuery; previous: EventFilterQuery }>,
    grouping: EventGrouping,
  ) => EventGrouping;
  /**
   * The link after a filter change: the filter.
   */
  toFilterSearch: (
    previous: Readonly<CalendarSearch>,
    filter: EventFilterQuery,
    effectiveFilter: EventFilterQuery,
  ) => CalendarSearch;
  /**
   * The link after a grouping change: the grouping, none being the default.
   */
  toGroupSearch: (
    previous: Readonly<CalendarSearch>,
    group: EventGrouping,
    context: Readonly<{
      effectiveFilter: EventFilterQuery;
      fields: readonly EventGroupField[];
    }>,
  ) => CalendarSearch;
  // TODO: Declare what the hook returns.
}

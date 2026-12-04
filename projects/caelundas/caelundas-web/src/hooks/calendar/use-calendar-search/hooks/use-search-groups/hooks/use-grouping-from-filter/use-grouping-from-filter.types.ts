import type { EventFilterQuery } from "../../../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.types";
import type {
  EventGroupField,
  EventGrouping,
} from "../../../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { UseFilterScopeResult } from "../../../../../../query/use-filter-picks/hooks/use-filter-scope/use-filter-scope.types";
import type { CalendarSearch } from "../../../../calendar-search.types";
import type { UseGroupRulesResult } from "../use-group-rules/use-group-rules.types";
import type { UseOwnedValuesResult } from "../use-owned-values/use-owned-values.types";

// 🏷️ Types

/** What the hook takes from the hooks beside it. */
export interface UseGroupingFromFilterDependencies {
  applyGroupRules: UseGroupRulesResult["applyGroupRules"];
  isSameValues: UseOwnedValuesResult["isSameValues"];
  readOwnedField: UseOwnedValuesResult["readOwnedField"];
  readValues: UseOwnedValuesResult["readValues"];
  scopeFilter: UseFilterScopeResult["scopeFilter"];
}

/**
 * Holds toGroupSearch, listOwnedValues, syncLevel, syncGroupingFromFilter.
 */
export interface UseGroupingFromFilterResult {
  /**
   * The grouping after a filter change: owned levels take their rule's tags, or the whole root; unchanged otherwise.
   */
  syncGroupingFromFilter: (
    change: Readonly<{ next: EventFilterQuery; previous: EventFilterQuery }>,
    grouping: EventGrouping,
  ) => EventGrouping;
  /**
   * The link after a grouping change: the grouping, none being the default, and the filter with the rules its tags own.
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

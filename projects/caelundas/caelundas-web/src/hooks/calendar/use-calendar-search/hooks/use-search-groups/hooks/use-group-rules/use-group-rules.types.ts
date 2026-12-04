import type { EventFilterQuery } from "../../../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.types";
import type {
  EventGroupField,
  EventGrouping,
} from "../../../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { UseFilterScopeResult } from "../../../../../../query/use-filter-picks/hooks/use-filter-scope/use-filter-scope.types";
import type { UseOwnedValuesResult } from "../use-owned-values/use-owned-values.types";

// 🏷️ Types

/** What the hook takes from the hooks beside it. */
export interface UseGroupRulesDependencies {
  isSameValues: UseOwnedValuesResult["isSameValues"];
  listGroupPicks: UseOwnedValuesResult["listGroupPicks"];
  readOwnedField: UseOwnedValuesResult["readOwnedField"];
  readValues: UseOwnedValuesResult["readValues"];
  scopeFilter: UseFilterScopeResult["scopeFilter"];
}

/**
 * Holds rewriteNodes, createOwnedId, applyGroupRules.
 */
export interface UseGroupRulesResult {
  /**
   * The filter with a rule per Group-picked tag root: updated, dropped or added; unchanged when nothing changes.
   */
  applyGroupRules: (
    filter: Readonly<EventFilterQuery>,
    grouping: EventGrouping,
    fields: readonly EventGroupField[],
  ) => EventFilterQuery;
  // TODO: Declare what the hook returns.
}

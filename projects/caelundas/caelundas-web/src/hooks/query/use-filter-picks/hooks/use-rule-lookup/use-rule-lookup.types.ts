import type { EventQueryPick } from "../../../../../components/calendar-events/event-query-menu/event-query-menu.types";
import type {
  EventFilterQuery,
  EventFilterRule,
} from "../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.types";

// 🏷️ Types

/**
 * Finds the rule a pick joins in a filter.
 */
export interface UseRuleLookupResult {
  /**
   * A rule id no top-level node of the filter holds yet.
   */
  createRuleId: (filter: Readonly<EventFilterQuery>, fieldId: string) => string;
  /**
   * The top-level rule on a field, if there is one that is not negated.
   */
  findRule: (
    filter: Readonly<EventFilterQuery>,
    fieldId: string,
  ) => EventFilterRule | undefined;
  /**
   * The rule the pick joins: the field's, if its operator is the pick's or the pick holds one value.
   */
  findTarget: (
    filter: Readonly<EventFilterQuery>,
    pick: Readonly<EventQueryPick>,
  ) => EventFilterRule | undefined;
  /**
   * The values as text, so a rule's picks and the menu's compare alike whatever they were typed.
   */
  toTexts: (value: unknown) => string[];
  // TODO: Declare what the hook returns.
}

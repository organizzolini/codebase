import type {
  EventFilterField,
  EventFilterQuery,
} from "../../../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.types";

// 🏷️ Types

/**
 * Lists, rewrites and moves the rules a field chip holds.
 */
export interface UseRuleEditResult {
  /**
   * Moves a rule to another field with that field's operator.
   */
  moveRuleField: (
    query: EventFilterQuery,
    ruleId: string,
    field: Readonly<Pick<EventFilterField, "defaultOperator" | "id">>,
  ) => EventFilterQuery;
  // TODO: Declare what the hook returns.
}

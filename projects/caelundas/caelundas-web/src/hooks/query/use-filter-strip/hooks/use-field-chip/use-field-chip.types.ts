import type {
  EventFilterField,
  EventFilterQuery,
  EventFilterRule,
} from "../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.types";
import type { CascaderNode, FilterOperator } from "@codebase/presentation";

// 🏷️ Types

/**
 * Builds a field chip's items and moves its rule.
 */
export interface UseFieldChipResult {
  /**
   * The fields a chip can switch to.
   */
  createFieldItems: (fields: readonly EventFilterField[]) => CascaderNode[];
  /**
   * The operator a rule holds, among those its field offers.
   */
  findRuleOperator: (
    resolve: (field: EventFilterField) => FilterOperator[],
    field: EventFilterField | undefined,
    rule: Readonly<Pick<EventFilterRule, "operator">>,
  ) => FilterOperator | undefined;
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

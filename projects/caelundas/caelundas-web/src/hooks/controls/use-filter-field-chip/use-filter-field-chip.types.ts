import type {
  EventFilterField,
  EventFilterQuery,
  EventFilterRule,
} from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { CascaderNode, FilterOperator } from "@codebase/presentation";

// 🏷️ Types

/**
 * What a filter chip needs to switch its rule to another field.
 */
export interface UseFilterFieldChipResult {
  /**
   * Lists the fields a chip can switch to, tag roots under a Tag row.
   */
  createFieldItems: (fields: readonly EventFilterField[]) => CascaderNode[];
  /**
   * Finds the operator a rule holds among those its field offers.
   */
  findRuleOperator: (
    resolve: (field: EventFilterField) => FilterOperator[],
    field: EventFilterField | undefined,
    rule: Readonly<Pick<EventFilterRule, "operator">>,
  ) => FilterOperator | undefined;
  /**
   * Moves a rule to another field, with that field's operator and no values.
   */
  moveRuleField: (
    query: EventFilterQuery,
    ruleId: string,
    field: Readonly<Pick<EventFilterField, "defaultOperator" | "id">>,
  ) => EventFilterQuery;
}

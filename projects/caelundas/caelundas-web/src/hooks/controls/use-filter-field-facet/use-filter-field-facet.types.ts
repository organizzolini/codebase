import type {
  EventFilterField,
  EventFilterQuery,
} from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/**
 * What a filter facet needs to switch its rule to another field.
 */
export interface UseFilterFieldFacetResult {
  /**
   * Lists the fields a facet can switch to, tag roots under a Tag row.
   */
  createFieldItems: (fields: readonly EventFilterField[]) => CascaderNode[];
  /**
   * Moves a rule to another field, with that field's operator and no values.
   */
  moveRuleField: (
    query: EventFilterQuery,
    ruleId: string,
    field: Readonly<Pick<EventFilterField, "defaultOperator" | "id">>,
  ) => EventFilterQuery;
}

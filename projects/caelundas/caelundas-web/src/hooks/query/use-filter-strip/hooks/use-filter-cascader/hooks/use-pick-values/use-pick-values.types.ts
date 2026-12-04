import type {
  EventFilterField,
  EventFilterQuery,
} from "../../../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.types";
import type { CascaderNode, FilterOption } from "@codebase/presentation";

// 🏷️ Types

/**
 * Turns picked cascader rows into filter values.
 */
export interface UsePickValuesResult {
  /**
   * Whether a row is a value that can be ticked.
   */
  isValue: (node: CascaderNode) => boolean;
  /**
   * The fields a list can filter by.
   */
  listPickFields: (fields: readonly EventFilterField[]) => EventFilterField[];
  /**
   * What to tick for a filter: each value its rules pick.
   */
  toFilterValue: (
    fields: readonly EventFilterField[],
    query: EventFilterQuery,
  ) => string[];
  /**
   * One row's value: the field and tag ids.
   */
  toRowValue: (field: EventFilterField, option: FilterOption) => string;
  // TODO: Declare what the hook returns.
}

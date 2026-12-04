import type {
  EventFilterField,
  EventFilterQuery,
} from "../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.types";
import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/**
 * Builds the Filter cascader's items and reads its values.
 */
export interface UseFilterCascaderResult {
  /**
   * The attributes to filter by.
   */
  createFilterItems: (fields: readonly EventFilterField[]) => CascaderNode[];
  /**
   * Whether a row is a value that can be ticked.
   */
  isValue: (node: CascaderNode) => boolean;
  /**
   * The filter ticked values mean: one rule per field with picks.
   */
  toFilterQuery: (
    ticked: readonly string[],
    fields: readonly EventFilterField[],
    query: EventFilterQuery,
  ) => EventFilterQuery;
  /**
   * What to tick for a filter: each value its rules pick.
   */
  toFilterValue: (
    fields: readonly EventFilterField[],
    query: EventFilterQuery,
  ) => string[];
  // TODO: Declare what the hook returns.
}

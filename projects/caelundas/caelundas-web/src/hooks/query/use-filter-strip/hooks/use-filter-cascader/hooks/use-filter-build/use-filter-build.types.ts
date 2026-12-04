import type {
  EventFilterField,
  EventFilterQuery,
} from "../../../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.types";
import type { UsePickValuesResult } from "../use-pick-values/use-pick-values.types";

// 🏷️ Types

/**
 * What useFilterBuild needs from the hooks beside it.
 */
export interface UseFilterBuildProperties {
  listPickFields: UsePickValuesResult["listPickFields"];
}

/**
 * Builds a filter query from the rows picked.
 */
export interface UseFilterBuildResult {
  /**
   * The filter ticked values mean: one rule per field with picks.
   */
  toFilterQuery: (
    ticked: readonly string[],
    fields: readonly EventFilterField[],
    query: EventFilterQuery,
  ) => EventFilterQuery;
  // TODO: Declare what the hook returns.
}

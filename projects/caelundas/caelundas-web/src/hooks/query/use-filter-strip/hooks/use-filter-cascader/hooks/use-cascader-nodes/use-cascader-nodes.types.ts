import type { EventFilterField } from "../../../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.types";
import type { UseFilterFieldsResult } from "../../../use-filter-fields/use-filter-fields.types";
import type { UsePickValuesResult } from "../use-pick-values/use-pick-values.types";
import type { CascaderNode, FilterOption } from "@codebase/presentation";

// 🏷️ Types

/**
 * What useCascaderNodes needs from the hooks beside it.
 */
export interface UseCascaderNodesProperties {
  describeTagOption: UseFilterFieldsResult["describeTagOption"];
  toRowValue: UsePickValuesResult["toRowValue"];
}

/**
 * Nests filter options into cascader nodes.
 */
export interface UseCascaderNodesResult {
  /**
   * A field's values as nodes, nested by depth where they carry one.
   */
  nestOptions: (
    field: EventFilterField,
    options: readonly FilterOption[],
  ) => CascaderNode[];
  // TODO: Declare what the hook returns.
}

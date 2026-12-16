// 🏷️ Types

import type {
  EventFilterField,
  EventFilterRule,
  EventFilterValue,
} from "../../../../../../../../hooks/use-filter-query/event-filters.types";
import type {
  QueryFacetSegmentModel,
  QueryMenuModel,
} from "../../../../../query-strip/query-strip.types";
import type { UseFilterCascaderResult } from "../use-filter-cascader/use-filter-cascader.types";

/**
 * What the Filter list offers, which a value's tree is made from.
 */
export interface UseFilterValueOptions {
  cascader: UseFilterCascaderResult;
}

/**
 * How a rule's value reads and is edited.
 */
export interface UseFilterValueResult {
  /**
   * The tree of a field's values with the given ones ticked; a pick hands on the values left ticked.
   */
  createValueMenu: (
    field: Readonly<EventFilterField>,
    values: readonly string[],
    apply: (value: EventFilterValue) => void,
  ) => QueryMenuModel;
  /**
   * A rule's value button and what it opens, a tree or inputs; none when the operator takes no value.
   */
  createValueSegment: (
    rule: Readonly<EventFilterRule>,
    field: Readonly<EventFilterField>,
    apply: (value: EventFilterValue) => void,
  ) => QueryFacetSegmentModel | undefined;
}

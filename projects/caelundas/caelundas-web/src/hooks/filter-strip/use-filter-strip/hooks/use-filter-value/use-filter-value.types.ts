// 🏷️ Types

import type { QueryFacetSegmentModel } from "../../../../../components/controls/query-strip/query-strip.types";
import type {
  EventFilterField,
  EventFilterRule,
  EventFilterValue,
} from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { UseFilterCascaderResult } from "../../../../query/use-query-menu-tree/hooks/use-filter-cascader/use-filter-cascader.types";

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
   * A rule's value button and what it opens, a tree or inputs; none when the operator takes no value.
   */
  createValueSegment: (
    rule: Readonly<EventFilterRule>,
    field: Readonly<EventFilterField>,
    apply: (value: EventFilterValue) => void,
  ) => QueryFacetSegmentModel | undefined;
}

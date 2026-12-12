// 🏷️ Types

import type { QueryMenuModel } from "../../../../../query-strip/query-strip.types";
import type {
  EventFilterField,
  EventFilterQuery,
} from "../../../../components/event-filter-model/event-filters.types";
import type { UseFilterCascaderResult } from "../use-filter-cascader/use-filter-cascader.types";

/**
 * The fields, the filter, and where an edit goes.
 */
export interface UseFilterOpenerOptions {
  /**
   * What the Filter list offers and ticks.
   */
  cascader: UseFilterCascaderResult;
  /**
   * Every field, which names a rule's own.
   */
  fields: readonly EventFilterField[];
  onChange: (query: EventFilterQuery) => void;
  query: EventFilterQuery;
}

/**
 * The tree of values the Filter button opens.
 */
export type UseFilterOpenerResult = QueryMenuModel;

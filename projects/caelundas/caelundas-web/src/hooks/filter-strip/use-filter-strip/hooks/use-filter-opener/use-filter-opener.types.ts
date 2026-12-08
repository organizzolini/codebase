// 🏷️ Types

import type { QueryMenuModel } from "../../../../../components/controls/query-strip/query-strip.types";
import type {
  EventFilterField,
  EventFilterQuery,
} from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { UseFilterCascaderResult } from "../../../../query/use-query-menu-tree/hooks/use-filter-cascader/use-filter-cascader.types";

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
  /**
   * The fields the menu offers.
   */
  offered: readonly EventFilterField[];
  onChange: (query: EventFilterQuery) => void;
  query: EventFilterQuery;
}

/**
 * The tree of values the Filter button opens.
 */
export type UseFilterOpenerResult = QueryMenuModel;

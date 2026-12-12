// 🏷️ Types

import type {
  QueryFacetModel,
  QueryMenuModel,
} from "../../../../../components/controls/query-strip/query-strip.types";
import type {
  EventFilterField,
  EventFilterQuery,
} from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { FilterDateRange } from "../../../../../components/querying/query-bar/components/filter-strip/filter-strip.types";
import type { UseFilterValueResult } from "../use-filter-value/use-filter-value.types";

/**
 * What the weekday menu is made from and where its picks go.
 */
export interface FilterWeekdayContext {
  /**
   * Makes the tree of a field's values.
   */
  createValueMenu: UseFilterValueResult["createValueMenu"];
  /**
   * Every field, among which the weekday.
   */
  fields: readonly EventFilterField[];
  onChange: (query: EventFilterQuery) => void;
  query: EventFilterQuery;
}

/**
 * The date range facet and the Weekday menu it holds.
 */
export interface UseFilterDateRangeResult {
  /**
   * The pinned facet of back, the range button and forward; the range button opens the picker over the weekday menu.
   */
  createDateFacet: (
    date: Readonly<FilterDateRange>,
    weekday: QueryMenuModel | undefined,
  ) => QueryFacetModel;
  /**
   * The tree of weekdays, whose picks write the weekday rule; none when the data has no weekday field.
   */
  createWeekdayMenu: (
    context: Readonly<FilterWeekdayContext>,
  ) => QueryMenuModel | undefined;
}

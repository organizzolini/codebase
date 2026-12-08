// 🏷️ Types

import type { QueryFacetModel } from "../../../../../components/controls/query-strip/query-strip.types";
import type {
  EventFilterField,
  EventFilterQuery,
} from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { FilterDateRange } from "../../../../../components/querying/query-bar/components/filter-strip/filter-strip.types";
import type { StripFold } from "../../../../../components/querying/query-bar/components/query-strip-base/query-strip-base.types";
import type { UseFilterValueResult } from "../use-filter-value/use-filter-value.types";

/**
 * What the facets are drawn from and where an edit goes.
 */
export interface FilterFacetsContext {
  /**
   * Makes a field's tree of values, as the date range facet's Weekday menu is.
   */
  createValueMenu: UseFilterValueResult["createValueMenu"];
  /**
   * Makes a rule's value button and what it opens.
   */
  createValueSegment: UseFilterValueResult["createValueSegment"];
  /**
   * The days the layout shows, drawn first as the date range facet; none are drawn when absent.
   */
  date: FilterDateRange | undefined;
  /**
   * Every field, which names a rule's own.
   */
  fields: readonly EventFilterField[];
  /**
   * How the strip folds; its facets cannot fold when absent.
   */
  fold: StripFold | undefined;
  /**
   * The fields the field menu offers.
   */
  offered: readonly EventFilterField[];
  onChange: (query: EventFilterQuery) => void;
}

/**
 * The facets a filter draws.
 */
export interface UseFilterFacetsResult {
  /**
   * One facet for each rule: its field, operation and value, or a plain button for an unknown field.
   */
  createFilterFacets: (
    query: EventFilterQuery,
    context: Readonly<FilterFacetsContext>,
  ) => QueryFacetModel[];
  /**
   * The labels of the facets a folded strip lists, the pinned ones left out.
   */
  listFacetNames: (facets: readonly QueryFacetModel[]) => string[];
}

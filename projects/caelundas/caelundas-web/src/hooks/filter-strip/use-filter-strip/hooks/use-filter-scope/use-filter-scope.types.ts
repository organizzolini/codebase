// 🏷️ Types

import type {
  EventFilterField,
  EventFilterQuery,
} from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { ResolvedView } from "../../../../../components/querying/query-bar/components/view-strip/components/views/views.types";
import type { FacetFieldsFragment } from "../../../../../graphql/generated/operations";

/**
 * The data's facets and the default filter.
 */
export interface UseFilterScopeOptions {
  /**
   * What a link naming no filter stands for.
   */
  effectiveFilter: EventFilterQuery | undefined;
  facets: readonly FacetFieldsFragment[];
  /**
   * The views, whose default one stands for no filter when no effective filter is given.
   */
  views: readonly ResolvedView[];
}

/**
 * The data's fields and the filter.
 */
export interface UseFilterScopeResult {
  /**
   * Every field, which a menu offers and a rule names.
   */
  fields: readonly EventFilterField[];
  /**
   * Writes an edited filter: the finished rules to the link, the rest kept here.
   */
  onChange: (query: EventFilterQuery) => void;
  /**
   * The filter shown: the link's, with the rules still being built.
   */
  query: EventFilterQuery;
}

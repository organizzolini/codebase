// 🏷️ Types

import type { FacetFieldsFragment } from "../../../../../../../../graphql/generated/operations";
import type { LayoutName } from "../../../../../layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { ResolvedView } from "../../../../../view-strip/view-strip.types";
import type {
  EventFilterField,
  EventFilterQuery,
} from "../../../use-filter-query/event-filters.types";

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
   * Active layout; `skyfield` scopes filter fields to Body and Aspect.
   */
  layout?: LayoutName | undefined;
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

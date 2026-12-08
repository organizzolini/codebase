// 🏷️ Types

import type {
  EventFilterField,
  EventFilterQuery,
} from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { ResolvedView } from "../../../../../components/querying/query-bar/components/view-strip/components/views/views.types";
import type { FacetFieldsFragment } from "../../../../../graphql/generated/operations";
import type { LayoutName } from "../../../../layout/use-layout-parameters/layout-names.types";
import type { UseSelectQueryResult } from "../../../../query/use-select-query/use-select-query.types";

/**
 * The data's facets, the layout, and the default filter.
 */
export interface UseFilterScopeOptions {
  /**
   * What the link's Select strip holds: a table's columns, or the other layouts' metrics.
   */
  columns: UseSelectQueryResult["value"];
  /**
   * What a link naming no filter stands for.
   */
  effectiveFilter: EventFilterQuery | undefined;
  facets: readonly FacetFieldsFragment[];
  layout: LayoutName;
  /**
   * The views, whose default one stands for no filter when no effective filter is given.
   */
  views: readonly ResolvedView[];
}

/**
 * The data's fields, the offered ones, and the filter.
 */
export interface UseFilterScopeResult {
  /**
   * Every field, which names a rule's own.
   */
  fields: readonly EventFilterField[];
  /**
   * The fields a menu offers: those of a table's selected columns, or every one.
   */
  offered: readonly EventFilterField[];
  /**
   * Writes an edited filter: the finished rules to the link, the rest kept here.
   */
  onChange: (query: EventFilterQuery) => void;
  /**
   * The filter shown: the link's, with the rules still being built.
   */
  query: EventFilterQuery;
}

// 🏷️ Types

import type { QueryStripModel } from "../../../components/controls/query-strip/query-strip.types";
import type { EventFilterQuery } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { FilterDateRange } from "../../../components/querying/query-bar/components/filter-strip/filter-strip.types";
import type { StripFold } from "../../../components/querying/query-bar/components/query-strip-base/query-strip-base.types";
import type { ResolvedView } from "../../../components/querying/query-bar/components/view-strip/components/views/views.types";
import type { FacetFieldsFragment } from "../../../graphql/generated/operations";
import type { LayoutName } from "../../layout/use-layout-parameters/layout-names.types";

/**
 * The data's facets, layout, fold, and default filter.
 */
export interface UseFilterStripOptions {
  /**
   * The days the layout shows; the strip draws no date range without them.
   */
  date?: FilterDateRange | undefined;
  /**
   * What a link naming no filter stands for.
   */
  effectiveFilter?: EventFilterQuery | undefined;
  facets: readonly FacetFieldsFragment[];
  /**
   * How the strip folds; it does not when absent.
   */
  fold?: StripFold | undefined;
  layout: LayoutName;
  /**
   * The views, whose default one stands for a link naming no filter when no effective filter is given.
   */
  views?: readonly ResolvedView[] | undefined;
}

/**
 * The Filter strip's model.
 */
export type UseFilterStripResult = QueryStripModel;

import type { QueryStripModel } from "../../../components/controls/query-strip/query-strip.types";
import type { EventFilterQuery } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { StripFold } from "../../../components/querying/query-bar/components/query-strip-base/query-strip-base.types";
import type { FacetFieldsFragment } from "../../../graphql/generated/operations";
import type { LayoutName } from "../../layout/use-layout-parameters/layout-names.types";

// 🏷️ Types

/**
 * The data's facets, the fold, the layout and the opening filter.
 */
export interface UseGroupStripProperties {
  /**
   * The filter the calendar opens on, which a link naming none stands for.
   */
  effectiveFilter?: EventFilterQuery | undefined;
  facets: readonly FacetFieldsFragment[];
  /**
   * How the strip folds; it does not when absent.
   */
  fold?: StripFold | undefined;
  layout: LayoutName;
}

/**
 * The Group strip's model.
 */
export type UseGroupStripResult = QueryStripModel;

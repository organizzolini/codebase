import type { FacetFieldsFragment } from "../../../../../../graphql/generated/operations";
import type { EventFilterQuery } from "../../../filter-strip/hooks/use-filter-query/event-filters.types";
import type { LayoutName } from "../../../layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type {
  QueryStripModel,
  StripFold,
} from "../../../query-strip/query-strip.types";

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

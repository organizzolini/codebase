import type { EventFilterQuery } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { ViewMatch } from "../../../components/querying/query-bar/components/view-strip/view-strip.types";
import type { FacetFieldsFragment } from "../../../graphql/generated/operations";
import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/**
 * The facets the views resolve against, and the filter.
 */
export interface UseViewStripProperties {
  effectiveFilter?: EventFilterQuery | undefined;
  facets: readonly FacetFieldsFragment[];
}

/**
 * The views listed, the one matched, and the pick handler.
 */
export interface UseViewStripResult {
  /**
   * The name of the view the link matches, Custom for none.
   */
  active: string | undefined;
  activeIcon: string;
  /**
   * Writes the view picked to the link, and says whether the data has it.
   */
  handleValueChange: (next: readonly string[]) => boolean;
  items: CascaderNode[];
  value: string[];
  /**
   * The views the data can show, in menu order.
   */
  views: ViewMatch[];
}

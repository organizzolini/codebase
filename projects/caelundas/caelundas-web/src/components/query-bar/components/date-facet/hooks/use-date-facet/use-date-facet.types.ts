// 🏷️ Types

import type { FilterDateRange } from "../../date-facet.types";
import type { QueryFacetModel } from "@codebase/presentation";

/**
 * The date range facet.
 */
export interface UseDateFacetResult {
  /**
   * The pinned facet of back, the range button and forward; the range button opens the picker.
   */
  createDateFacet: (date: Readonly<FilterDateRange>) => QueryFacetModel;
}

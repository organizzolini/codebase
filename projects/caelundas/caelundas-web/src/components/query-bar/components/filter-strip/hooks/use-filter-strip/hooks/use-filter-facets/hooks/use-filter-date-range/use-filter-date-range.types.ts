// 🏷️ Types

import type { QueryFacetModel } from "../../../../../../../query-strip/query-strip.types";
import type { FilterDateRange } from "../../../../../../filter-strip.types";

/**
 * The date range facet.
 */
export interface UseFilterDateRangeResult {
  /**
   * The pinned facet of back, the range button and forward; the range button opens the picker.
   */
  createDateFacet: (date: Readonly<FilterDateRange>) => QueryFacetModel;
}

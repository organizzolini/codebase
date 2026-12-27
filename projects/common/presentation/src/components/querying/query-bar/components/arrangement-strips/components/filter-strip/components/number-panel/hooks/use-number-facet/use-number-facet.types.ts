import type { QueryFacetModel } from "../../../../../../../../../query-strip/query-strip.types";
import type { QueryFilterRule } from "../../../../../../../../query-bar.types";
import type { FilterFacetContext } from "../../../../filter-strip.types";

// 🏷️ Types

/** DOCT:use-number-facet */
export interface UseNumberFacetResult {
  toNumberFacet: (
    rule: QueryFilterRule,
    context: FilterFacetContext,
  ) => QueryFacetModel;
}

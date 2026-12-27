import type { QueryFacetModel } from "../../../../../../../query-strip/query-strip.types";
import type { QueryFilterRule } from "../../../../../../query-bar.types";
import type { FilterFacetContext } from "../../filter-strip.types";

// 🏷️ Types

/** DOCT:use-filter-facets */
export interface UseFilterFacetsResult {
  toDiscreteFacet: (
    rule: QueryFilterRule,
    context: FilterFacetContext,
  ) => QueryFacetModel;
  toRangeFacet: (
    rule: QueryFilterRule,
    context: FilterFacetContext,
  ) => QueryFacetModel;
}

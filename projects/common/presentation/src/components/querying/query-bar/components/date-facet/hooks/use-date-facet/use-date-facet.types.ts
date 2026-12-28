import type {
  QueryFacetModel,
  QueryFacetSegmentModel,
} from "../../../../../query-strip/query-strip.types";
import type { FilterDateRange } from "../../date-facet.types";

// 🏷️ Types

/** The maker of a date facet. */
export interface UseDateFacetResult {
  toDateFacet: (date: Readonly<FilterDateRange>) => QueryFacetModel & {
    /** The range button first, which is always there. */
    segments: readonly [QueryFacetSegmentModel, ...QueryFacetSegmentModel[]];
  };
}

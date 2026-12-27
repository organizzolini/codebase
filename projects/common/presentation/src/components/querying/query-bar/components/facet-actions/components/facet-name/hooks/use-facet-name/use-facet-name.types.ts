import type { QueryState } from "../../../../../../query-bar.types";
import type { AttributeIndex } from "../../../../../attribute-menu/attribute-menu.types";
import type { UseValueComparisonsResult } from "../../../../../attribute-menu/components/value-panel/hooks/use-value-comparisons/use-value-comparisons.types";
import type { FacetName, FacetPlace } from "../../../../facet-actions.types";

// 🏷️ Types

/** The maker of facet names. */
export interface UseFacetNameResult {
  toFacetName: (
    index: AttributeIndex,
    query: QueryState,
    place: FacetPlace & {
      listComparisons: UseValueComparisonsResult["listComparisons"];
    },
  ) => FacetName;
}

import type { QueryState } from "../../../../../../query-bar.types";
import type { AttributeIndex } from "../../../../../attribute-menu/attribute-menu.types";
import type { FacetName, FacetPlace } from "../../../../facet-actions.types";

// 🏷️ Types

/** The maker of facet names. */
export interface UseFacetNameResult {
  toFacetName: (
    index: AttributeIndex,
    query: QueryState,
    options2: FacetPlace,
  ) => FacetName;
}

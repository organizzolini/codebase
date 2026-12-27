import type { QueryState } from "../../../../../../query-bar.types";
import type { AttributeIndex } from "../../../../../attribute-menu/attribute-menu.types";
import type { FacetChoice, FacetPlace } from "../../../../facet-actions.types";

// 🏷️ Types

/** The maker of a facet's choices. */
export interface UseOperatorChoicesResult {
  listChoices: (
    index: AttributeIndex,
    query: QueryState,
    options2: FacetPlace,
  ) => FacetChoice[];
}

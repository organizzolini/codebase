import type { QueryState } from "../../../../../../../query-link/components/query-language/query-language.types";
import type { AttributeIndex } from "../../../../../attribute-menu/attribute-menu.types";
import type { UseAttributeIndexResult } from "../../../../../attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index.types";
import type { UseValueComparisonsResult } from "../../../../../attribute-menu/components/value-panel/hooks/use-value-comparisons/use-value-comparisons.types";
import type { FacetChoice, FacetPlace } from "../../../../facet-actions.types";

// 🏷️ Types

/** The maker of a facet's choices. */
export interface UseOperatorChoicesResult {
  listChoices: (
    index: AttributeIndex,
    query: QueryState,
    place: FacetPlace & {
      isPickedRule: UseAttributeIndexResult["isPickedRule"];
      listComparisons: UseValueComparisonsResult["listComparisons"];
    },
  ) => FacetChoice[];
}

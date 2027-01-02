import type { QueryState } from "../../../../../../../query-link/components/query-language/query-language.types";
import type { AttributeIndex } from "../../../../../attribute-menu/attribute-menu.types";
import type { UseAttributeIndexResult } from "../../../../../attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index.types";
import type { UseValueComparisonsResult } from "../../../../../attribute-menu/components/value-panel/hooks/use-value-comparisons/use-value-comparisons.types";
import type { FacetName, FacetPlace } from "../../../../facet-actions.types";

// 🏷️ Types

/** The makers of facet names and of values in words. */
export interface UseFacetNameResult {
  toFacetName: (
    index: AttributeIndex,
    query: QueryState,
    place: FacetPlace & {
      isPickedRule: UseAttributeIndexResult["isPickedRule"];
      listComparisons: UseValueComparisonsResult["listComparisons"];
    },
  ) => FacetName;
  /** A value, or the two ends of a range, in words. */
  toTyped: (
    values: readonly string[],
    valueType: null | string | undefined,
  ) => string;
}

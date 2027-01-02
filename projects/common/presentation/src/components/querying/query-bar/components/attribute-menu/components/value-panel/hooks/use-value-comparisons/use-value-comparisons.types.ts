import type {
  QueryFilterRule,
  QueryState,
} from "../../../../../../../query-link/components/query-language/query-language.types";
import type {
  Attribute,
  AttributeComparison,
  AttributeIndex,
} from "../../../../attribute-menu.types";
import type { UseAttributeIndexResult } from "../../../attribute-index/hooks/use-attribute-index/use-attribute-index.types";

// 🏷️ Types

/** An attribute's comparisons and writes. */
export interface UseValueComparisonsResult {
  findTypedRule: (
    index: AttributeIndex,
    query: QueryState,
    place: Readonly<{
      either: string | undefined;
      isPickedRule: UseAttributeIndexResult["isPickedRule"];
      slug: string;
    }>,
  ) => QueryFilterRule | undefined;
  listComparisons: (
    options: Pick<Attribute, "operators" | "valueType">,
    rule: QueryFilterRule | undefined,
  ) => { comparisons: AttributeComparison[]; held: string | undefined };
  toEnds: (
    values: readonly string[],
    edit: AttributeComparison,
    rule: QueryFilterRule | undefined,
  ) => readonly string[];
}

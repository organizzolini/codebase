import type {
  QueryFilterRule,
  QueryState,
} from "../../../../../../query-bar.types";
import type {
  Attribute,
  AttributeComparison,
  AttributeIndex,
} from "../../../../attribute-menu.types";

// 🏷️ Types

/** An attribute's comparisons and writes. */
export interface UseValueComparisonsResult {
  findTypedRule: (
    index: AttributeIndex,
    query: QueryState,
    place: Readonly<{ either: string | undefined; slug: string }>,
  ) => QueryFilterRule | undefined;
  listComparisons: (
    options: Pick<Attribute, "operators" | "valueType">,
    rule: QueryFilterRule | undefined,
  ) => { comparisons: AttributeComparison[]; held: string | undefined };
  toEnds: (
    values: readonly string[],
    options1: AttributeComparison,
    rule: QueryFilterRule | undefined,
  ) => readonly string[];
  toWrittenQuery: (
    query: QueryState,
    options1: {
      isRequired: boolean;
      next: QueryFilterRule | undefined;
      rule: QueryFilterRule | undefined;
    },
  ) => QueryState;
}

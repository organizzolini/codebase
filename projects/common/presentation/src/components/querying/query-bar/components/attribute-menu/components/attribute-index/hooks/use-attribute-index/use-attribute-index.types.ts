import type { QueryFilterRule } from "../../../../../../../query-link/components/query-language/query-language.types";
import type {
  Attribute,
  AttributeIndex,
  MenuAttribute,
} from "../../../../attribute-menu.types";

// 🏷️ Types

/** The catalog's attributes, indexed. */
export interface UseAttributeIndexResult {
  indexAttributes: (attributes: readonly MenuAttribute[]) => AttributeIndex;
  isPickedRule: (index: AttributeIndex, rule: QueryFilterRule) => boolean;
  splitFacets: (
    attributes: readonly Attribute[],
    facets: readonly string[],
    pick: { field: string; strip?: "group" | "sort" },
  ) => string[];
  toChildren: (attributes: readonly Attribute[]) => Map<string, Attribute[]>;
  toReferences: (
    attribute: Attribute,
  ) => { href: string; label: string; spoken: string }[];
}

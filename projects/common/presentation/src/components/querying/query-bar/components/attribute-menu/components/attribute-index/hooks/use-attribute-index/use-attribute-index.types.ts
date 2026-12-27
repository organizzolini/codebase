import type { QueryCatalog } from "../../../../../../query-bar.types";
import type { SelectChoices } from "../../../../../presentation-strips/components/select-strip/select-strip.types";
import type {
  Attribute,
  AttributeIndex,
  MenuAttribute,
} from "../../../../attribute-menu.types";

// 🏷️ Types

/** The catalog's attributes, indexed. */
export interface UseAttributeIndexResult {
  indexAttributes: (attributes: readonly MenuAttribute[]) => AttributeIndex;
  splitLevels: (
    attributes: readonly Attribute[],
    levels: readonly string[],
    pick: { field: string; strip?: "group" | "sort" },
  ) => string[];
  toReferences: (
    options: Attribute,
  ) => { href: string; label: string; spoken: string }[];
  toSharedChoices: (catalog: QueryCatalog) => SelectChoices;
}

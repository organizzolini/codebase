import type { QueryFilterRule } from "../../../../../../query-bar.types";
import type {
  Attribute,
  AttributeIndex,
  BoxState,
  MenuAttribute,
} from "../../../../attribute-menu.types";

// 🏷️ Types

/** The catalog's attributes, indexed. */
export interface UseAttributeIndexResult {
  boxState: (
    covered: readonly string[] | undefined,
    picked: ReadonlySet<string>,
  ) => BoxState;
  indexAttributes: (attributes: readonly MenuAttribute[]) => AttributeIndex;
  isPickedRule: (options: AttributeIndex, options1: QueryFilterRule) => boolean;
  splitLevels: (
    attributes: readonly Attribute[],
    levels: readonly string[],
    options2: { field: string; strip?: "group" | "sort" },
  ) => string[];
  toChildren: (attributes: readonly Attribute[]) => Map<string, Attribute[]>;
}

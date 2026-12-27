import type {
  Attribute,
  AttributeIndex,
  BoxState,
  MenuAttribute,
} from "../../../../attribute-menu.types";

// 🏷️ Types

/** DOCT:use-attribute-index */
export interface UseAttributeIndexResult {
  boxState: (
    covered: readonly string[] | undefined,
    picked: ReadonlySet<string>,
  ) => BoxState;
  expandLevels: (
    attributes: readonly Attribute[],
    levels: readonly string[],
    strip?: "group" | "sort",
  ) => string[];
  indexAttributes: (attributes: readonly MenuAttribute[]) => AttributeIndex;
  toChildren: (attributes: readonly Attribute[]) => Map<string, Attribute[]>;
}

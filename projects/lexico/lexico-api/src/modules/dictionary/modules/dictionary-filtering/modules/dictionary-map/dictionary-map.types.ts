// 🏷️ Types

/** Where a category's value is stored. */
export interface DictionaryColumn {
  column: string;
  table: DictionaryTable;
  /** The inflection types that have the column. */
  types?: readonly string[];
}

/** A common table expression of one text condition's matched lemmas. */
export interface DictionaryRelation {
  /** Whether it is joined, to read its scores. */
  isScored: boolean;
  name: string;
}

/** A table a category is read from. */
export type DictionaryTable = "inflections" | "lexemes" | "ranks";

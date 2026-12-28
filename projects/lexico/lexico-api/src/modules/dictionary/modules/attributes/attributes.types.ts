import type { ConditionOperator } from "@codebase/interface";

// 🏷️ Types

/** One thing the dictionary query can name, before it is served. */
export interface DictionaryAttributeDefinition {
  isSelectingDefault?: boolean;
  isSortingDefault?: boolean;
  name: string;
  note: string;
  /** Absent for a text attribute and one only selected. */
  options?: readonly DictionaryOptionDefinition[];
  /** The slug of the root it is listed under. */
  root: string;
  /** How the search box looks in it. */
  searchOperator?: ConditionOperator;
  slug: string;
  /** What a query may do with it. */
  uses: readonly ("filter" | "group" | "select" | "sort")[];
}

/** One option of a discrete attribute. */
export interface DictionaryOptionDefinition<Value extends string = string> {
  name: string;
  note?: string;
  slug: string;
  /** What the database stores, or the band. */
  value: Value;
}

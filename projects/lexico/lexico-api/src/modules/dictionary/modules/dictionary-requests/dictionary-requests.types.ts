import type { QuerySqlBinder } from "@codebase/persistence";

// 🏷️ Types

/** One heading of a path: an attribute and its option's stored value. */
export interface DictionaryHeading {
  attribute: string;
  value: string;
}

/** The CTEs of the matched lemmas, to finish on their binder. */
export interface DictionaryMatched {
  binder: QuerySqlBinder;
  sql: string;
}

/** A validated query, its headings resolved to stored values. */
export interface DictionaryRequest {
  /** The headings the grouping keeps, at any level. */
  chosen: DictionaryHeading[];
  /** Attribute slugs grouped by, from the top down. */
  levels: string[];
  pagination: { page: number; size: number };
  /** The opened headings, from the top down. */
  path: DictionaryHeading[];
  sorts: DictionarySort[];
}

/** What a statement selects from the matched lemmas. */
export interface DictionarySelect {
  columns: string;
  /** Joins the columns read, over the `lexemes` alias. */
  joins?: readonly string[];
}

/** One sort level a query chose. */
export interface DictionarySort {
  field: string;
  order: "ascending" | "descending";
}

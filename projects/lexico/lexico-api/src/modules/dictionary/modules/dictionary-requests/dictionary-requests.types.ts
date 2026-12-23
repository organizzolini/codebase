// 🏷️ Types

/** One heading of a path: an attribute and its option's stored value. */
export interface DictionaryHeading {
  attribute: string;
  value: string;
}

/** The SQL a path adds to a select over a `lexemes` alias. */
export interface DictionaryNarrowing {
  conditions: string[];
  joins: string[];
}

/** A validated query, its headings resolved to stored values. */
export interface DictionaryRequest {
  pagination: { page: number; size: number };
  /** The opened headings, from the top down. */
  path: DictionaryHeading[];
  sorts: DictionarySort[];
}

/** One sort level a query chose. */
export interface DictionarySort {
  field: string;
  order: "ascending" | "descending";
}

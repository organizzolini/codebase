import type { QuerySqlHeading } from "@codebase/persistence";

// 🏷️ Types

/** A validated query, its headings checked. */
export interface DictionaryRequest {
  /** The headings the grouping keeps, at any level. */
  chosen: QuerySqlHeading[];
  /** Attribute slugs grouped by, from the top down. */
  levels: string[];
  pagination: { page: number; size: number };
  /** The opened headings, from the top down. */
  path: QuerySqlHeading[];
  sorts: DictionarySort[];
}

/** One sort level a query chose. */
export interface DictionarySort {
  field: string;
  order: "ascending" | "descending";
}

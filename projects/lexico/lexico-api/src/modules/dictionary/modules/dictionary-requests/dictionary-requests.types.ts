import type { DictionaryFiltering } from "../dictionary-filtering/dictionary-filtering.types";
import type { QuerySqlHeading } from "@codebase/persistence";

// 🏷️ Types

/** A validated query, its headings checked. */
export interface DictionaryRequest {
  /** The headings the grouping keeps, at any level. */
  chosen: QuerySqlHeading[];
  /** The filter, each `ANY` on a root as its attributes'. */
  filtering: DictionaryFiltering | undefined;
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

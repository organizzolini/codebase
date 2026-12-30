import type { DictionaryFiltering } from "../dictionary-filtering/dictionary-filtering.types";
import type { QuerySqlHeading } from "@codebase/persistence";

// 🏷️ Types

/** A validated query, its headings checked. */
export interface DictionaryRequest {
  /** Attribute slugs grouped by, from the top down. */
  facets: string[];
  /** The filter, each `ANY` on a root as its attributes'. */
  filtering: DictionaryFiltering | undefined;
  pagination: { page: number; size: number };
  /** The opened headings, from the top down. */
  path: QuerySqlHeading[];
  sorts: DictionarySort[];
}

/** One sort facet a query chose. */
export interface DictionarySort {
  field: string;
  order: "ascending" | "descending";
}

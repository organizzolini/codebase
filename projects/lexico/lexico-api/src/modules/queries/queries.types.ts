import type { GraphQLData, QueryInputValue } from "@codebase/interface";
import type { Attribute } from "@codebase/interface/attributes";
import type { QuerySqlHeading } from "@codebase/persistence";

// 🏷️ Types

/** What a check reads of an attribute, a root or a value. */
export type QueryAttribute = GraphQLData<
  Pick<
    Attribute,
    "isFilterable" | "isGroupable" | "isSortable" | "parents" | "slug"
  >
>;

/** A validated query, its headings checked. */
export interface QueryRequest {
  /** Attribute slugs grouped by, from the top down. */
  facets: string[];
  /** The filter, each `ANY` on a root as its attributes'. */
  filtering: NonNullable<QueryInputValue["filtering"]> | undefined;
  pagination: { page: number; size: number };
  /** The opened headings, from the top down. */
  path: QuerySqlHeading[];
  sorts: QuerySort[];
}

/** One sort facet a query chose. */
export interface QuerySort {
  field: string;
  order: "ascending" | "descending";
}

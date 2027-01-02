// 🏷️ Types

// Plain types, so this package does not import the decorated interface classes,
// and of no React, as an API reads links with them too.
/** A comparison of one attribute with some values. */
export interface QueryFilterCondition {
  field: string;
  operator: QueryOperator;
  values: string[];
}

/** One node of a filter tree: exactly one key is set. */
export type QueryFilterNode =
  | { and: QueryFilterNode[] }
  | { condition: QueryFilterCondition }
  | { not: QueryFilterNode }
  | { or: QueryFilterNode[] };

/**
 * One facet: `IS` takes option slugs, `BETWEEN` two ends, `ANY` exceptions.
 */
export interface QueryFilterRule {
  /** Results match any of the rules that share this name. */
  either?: string | undefined;
  field: string;
  negated?: boolean | undefined;
  operator: QueryOperator;
  values: readonly string[];
}

/** The query as the API takes it, with the page named. */
export interface QueryInputShape {
  filtering?: { root: QueryFilterNode };
  grouping?: { facets: string[] };
  pagination: { page: number; size: number };
  selecting?: { attributes: string[] };
  sorting?: { facets: QuerySortFacet[] };
  viewing?: { view: string };
}

/** How a condition compares, named as the GraphQL enum is. */
export type QueryOperator =
  | "ALL_OF"
  | "ANY"
  | "AT_LEAST"
  | "AT_MOST"
  | "BETWEEN"
  | "CONTAINS"
  | "GREATER_THAN"
  | "IS"
  | "LESS_THAN"
  | "MATCHES"
  | "MEANS"
  | "SIMILAR_TO"
  | "STARTS_WITH";

/** One sort facet: the field it orders by and its order. */
export interface QuerySortFacet {
  field: string;
  order: QuerySortOrder;
}

/** Which way a sort facet orders, named as the GraphQL enum is. */
export type QuerySortOrder = "ASCENDING" | "DESCENDING";

/** The API query, plus the layout and display the client keeps. */
export interface QueryState {
  display: readonly string[];
  filtering?: undefined | { rules: readonly QueryFilterRule[] };
  /** Facets of one attribute each. */
  grouping?: undefined | { facets: readonly string[] };
  layout: string;
  /**
   * Each opened heading's page, by its `>`-joined path; never sent.
   */
  open?: Readonly<Record<string, number>> | undefined;
  pagination?: undefined | { page: number; size: number };
  selecting?:
    | undefined
    | {
        attributes: readonly string[];
        /** Never sent in the query: only headings have them. */
        metrics?: readonly string[] | undefined;
      };
  sorting?: undefined | { facets: readonly QuerySortFacet[] };
  viewing?: undefined | { view: string };
}

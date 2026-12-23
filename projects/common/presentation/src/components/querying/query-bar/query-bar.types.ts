import type { LucideIcon } from "lucide-react";

// 🏷️ Types

/** One thing a query can name, and the strips that offer it. */
export interface QueryAttribute extends QueryCatalogOption {
  /**
   * Free values, filtered by operator rather than picked.
   */
  continuous?:
    | undefined
    | { kind: "number" }
    | { kind: "text"; operators: readonly QueryOperator[] };
  /**
   * A set of options to pick from.
   */
  discrete?: undefined | { options?: readonly QueryCatalogOption[] };
  /**
   * The Select menu's branch for it, and a note shown there instead.
   */
  select?:
    | undefined
    | { heading?: string | undefined; note?: string | undefined };
  strips: readonly Exclude<QueryFoldableStrip, "display">[];
}

/** Icons in place of the strips' own, by strip; null draws none. */
export type QueryBarIcons = Partial<
  Record<"layout" | "page" | "view" | QueryFoldableStrip, LucideIcon | null>
>;

/** What every strip takes: the catalog, the query and how it changes. */
export interface QueryBarStripProperties {
  catalog: QueryCatalog;
  className?: string | undefined;
  /**
   * Drawn in the opener: the strip's own when absent, none when null.
   */
  icon?: LucideIcon | null | undefined;
  /**
   * Hands over the whole next query, with only this strip's slice changed.
   */
  onChange: (next: QueryState) => void;
  value: QueryState;
}

/** Everything the strips can offer, supplied by the caller. */
export interface QueryCatalog {
  /**
   * One per slug, in the order the strips list them.
   */
  attributes: readonly QueryAttribute[];
  /**
   * How results order when the query names no sort.
   */
  defaultSort?: QuerySortLevel | undefined;
  displays: readonly QueryCatalogOption[];
  /**
   * Sets of sorts of which one applies at a time.
   */
  exclusiveSorts?: readonly (readonly string[])[] | undefined;
  layouts: readonly QueryCatalogOption[];
  /**
   * The most the API takes; absent, nothing is capped.
   */
  limits?: QueryCatalogLimits | undefined;
  /**
   * What the select strip offers over a group's items.
   */
  metrics?: readonly QueryCatalogOption[] | undefined;
  /**
   * The text attribute the search box writes to; no box without it.
   */
  search?: string | undefined;
  /**
   * Sorts the API takes beside the attributes.
   */
  sorts?: readonly QueryCatalogOption[] | undefined;
  views: readonly QueryCatalogOption[];
}

/** The most of each part an API takes in one query. */
export interface QueryCatalogLimits {
  /** Nodes of the filter tree, its root included, and each value but a range's. */
  filterNodes?: number | undefined;
  /** Filters narrowing a grouping, over all its levels. */
  groupingFilters?: number | undefined;
}

/** A link beside an option's note, such as a reference page. */
export interface QueryCatalogLink {
  href: string;
  label: string;
}

/** One strip option, with what a reader needs to choose it. */
export interface QueryCatalogOption {
  /**
   * References opened in a new tab beside the note.
   */
  links?: readonly QueryCatalogLink[] | undefined;
  name: string;
  /**
   * What the option adds to its name.
   */
  note?: string | undefined;
  slug: string;
}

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
  | { not: QueryFilterNode };

/**
 * One facet: `IS` takes option slugs, `BETWEEN` a start and end.
 */
export interface QueryFilterRule {
  field: string;
  negated?: boolean | undefined;
  operator: QueryOperator;
  values: readonly string[];
}

/** A strip that can fold its facets into a count. */
export type QueryFoldableStrip =
  | "display"
  | "filter"
  | "group"
  | "select"
  | "sort";

// Plain types, so this package does not import the decorated interface classes.
/** The query as the API takes it, with the page named. */
export interface QueryInputShape {
  filtering?: { root: QueryFilterNode };
  grouping?: { filters?: string[]; levels: string[] };
  pagination: { page: number; size: number };
  selecting?: { attributes: string[] };
  sorting?: { levels: QuerySortLevel[] };
  viewing?: { view: string };
}

/** How a condition compares, named as the GraphQL enum is. */
export type QueryOperator =
  | "BETWEEN"
  | "CONTAINS"
  | "IS"
  | "MATCHES"
  | "MEANS"
  | "SIMILAR_TO"
  | "STARTS_WITH";

/** A range's bounds, either open when absent. */
export interface QueryRangeBounds {
  end?: number;
  start?: number;
}

/** An optional query slice, which the bar may remove. */
export type QuerySliceKey =
  | "filtering"
  | "grouping"
  | "pagination"
  | "selecting"
  | "sorting"
  | "viewing";

/** Which way a sort level orders, named as the GraphQL enum is. */
export type QuerySortDirection = "ASCENDING" | "DESCENDING";

/** One sort level: the slug it orders by and its direction. */
export interface QuerySortLevel {
  direction: QuerySortDirection;
  slug: string;
}

/** The API query, plus the layout and display the client keeps. */
export interface QueryState {
  display: readonly string[];
  filtering?: undefined | { rules: readonly QueryFilterRule[] };
  /**
   * The strips folded into a count, which only the client keeps.
   */
  folded?: readonly QueryFoldableStrip[] | undefined;
  /**
   * The levels, and the `group/filter` references narrowing any of them.
   */
  grouping?:
    | undefined
    | { filters?: readonly string[]; levels: readonly string[] };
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
  sorting?: undefined | { levels: readonly QuerySortLevel[] };
  viewing?: undefined | { view: string };
}

// 🏷️ Types

/** A link an option offers beside its note, such as a reference page. */
export interface QueryCatalogLink {
  href: string;
  label: string;
}

/** One option a strip offers, with what a reader needs to choose it. */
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

/** A field, which a range filter can bound when numeric. */
export interface QueryCatalogField extends QueryCatalogOption {
  numeric: boolean;
}

/** A group, whose filters may arrive after the group is first drawn. */
export interface QueryCatalogGroup extends QueryCatalogOption {
  /**
   * Absent until loaded; the filter menu asks for them on expanding.
   */
  filters?: readonly QueryCatalogOption[] | undefined;
}

/** Everything the strips can offer, supplied by the caller. */
export interface QueryCatalog {
  displays: readonly QueryCatalogOption[];
  fields: readonly QueryCatalogField[];
  groups: readonly QueryCatalogGroup[];
  layouts: readonly QueryCatalogOption[];
  tags: readonly QueryCatalogOption[];
  views: readonly QueryCatalogOption[];
}

/** One node of a filter tree: exactly one key is set. */
export type QueryFilterNode =
  | { and: readonly QueryFilterNode[] }
  | { filter: string }
  | { not: QueryFilterNode }
  | { or: readonly QueryFilterNode[] }
  | {
      range: {
        end?: number | undefined;
        field: string;
        start?: number | undefined;
      };
    };

/** Which way a sort level orders, named as the GraphQL enum is. */
export type QuerySortDirection = "ASCENDING" | "DESCENDING";

/** One sort level: the slug it orders by and its direction. */
export interface QuerySortLevel {
  direction: QuerySortDirection;
  slug: string;
}

/**
 * The query the bar edits: the GraphQL `QueryInput`'s slices, plus the
 * layout and display the client alone keeps.
 */
export interface QueryState {
  display: readonly string[];
  filtering?: { root: QueryFilterNode } | undefined;
  grouping?: { levels: readonly string[] } | undefined;
  layout: string;
  pagination?: { page: number; size: number } | undefined;
  selecting?:
    | { fields: readonly string[]; tags: readonly string[] }
    | undefined;
  sorting?: { levels: readonly QuerySortLevel[] } | undefined;
  viewing?: { view: string } | undefined;
}

/** What every strip takes: the catalog, the query and how it changes. */
export interface QueryBarStripProperties {
  catalog: QueryCatalog;
  /**
   * Hands over the whole next query, with only this strip's slice changed.
   */
  onChange: (next: QueryState) => void;
  value: QueryState;
}

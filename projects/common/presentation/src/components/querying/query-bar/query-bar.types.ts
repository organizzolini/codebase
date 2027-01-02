import type { QueryMenuNode } from "../query-menu-tree/query-menu-tree.types";
import type {
  QueryMenuOptions,
  QuerySortOrder,
  QueryStripAdditions,
  RenderStripInPlace,
} from "../query-strip/query-strip.types";
import type {
  Attribute,
  AttributeStrip,
} from "./components/attribute-menu/attribute-menu.types";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

// 🏷️ Types

/** Icons in place of the strips' own, by strip; null draws none. */
export type QueryBarIcons = Partial<
  Record<
    "layout" | "page" | "settings" | "view" | AttributeStrip,
    LucideIcon | null
  >
>;

/** A strip that also lists the caller's own rows. */
export interface QueryBarInputStripProperties extends QueryBarStripProperties {
  /**
   * Appended to the opener's menu, such as rows holding inputs.
   */
  items?: readonly QueryMenuNode[] | undefined;
}

/** A strip whose menu also ticks the caller's own rows. */
export interface QueryBarPickStripProperties extends QueryBarInputStripProperties {
  /**
   * Told of the caller's rows one menu change ticks or clears.
   */
  onPick?: ((slugs: readonly string[]) => void) | undefined;
  /**
   * The caller's rows that are ticked.
   */
  picked?: readonly string[] | undefined;
}

/** What every strip takes: the catalog, the query and how it changes. */
export interface QueryBarStripProperties {
  catalog: QueryCatalog;
  className?: string | undefined;
  /**
   * The caller's own facets, drawn before and after the strip's.
   */
  facets?: QueryStripAdditions | undefined;
  /**
   * Drawn in the opener: the strip's own when absent, none when null.
   */
  icon?: LucideIcon | null | undefined;
  /**
   * How the strip's menus search and open.
   */
  menus?: QueryMenuOptions | undefined;
  /**
   * Hands over the whole next query, with only this strip's slice changed,
   * and how it moves through history where that matters.
   */
  onChange: (next: QueryState, options?: QueryNavigationOptions) => void;
  /** Draws the strip's menu in place, for the sheet. */
  renderInPlace?: RenderStripInPlace | undefined;
  value: QueryState;
}

/** Everything the strips can offer, supplied by the caller. */
export interface QueryCatalog {
  /** The roots, attributes and values, as every API returns them. */
  attributes: readonly Attribute[];
  /** The facets drawn while the query has no grouping. */
  defaultGroup?: readonly string[] | undefined;
  /**
   * How results order when the query names no sort.
   */
  defaultSort?: QuerySortFacet | undefined;
  displays: readonly QueryCatalogOption[];
  /**
   * Sets of sorts of which one applies at a time.
   */
  exclusiveSorts?: readonly (readonly string[])[] | undefined;
  /** Whether its attributes are still being read, as `useLoadingCatalog` says. */
  isLoading?: boolean | undefined;
  /** False where nothing is ranked, so relevance is never a sort. */
  isRanked?: boolean | undefined;
  layouts: readonly QueryCatalogOption[];
  /**
   * The most the API takes; absent, nothing is capped.
   */
  limits?: QueryCatalogLimits | undefined;
  /**
   * What the select strip offers over a group's items.
   */
  metrics?: readonly QueryCatalogOption[] | undefined;
  /** The page sizes offered. */
  pageSizes?: readonly number[] | undefined;
  /** One pick always stays: the last cannot be removed or cleared. */
  requiresSelect?: boolean | undefined;
  /**
   * Every way the search box looks for a text; no box without it.
   */
  search?: readonly QuerySearchWay[] | undefined;
  /**
   * Sorts the API takes beside the attributes.
   */
  sorts?: readonly QueryCatalogOption[] | undefined;
  /** The icon an attribute stands for, drawn in menus and facets. */
  toIcon?: ((attribute: Attribute) => ReactNode) | undefined;
  views: readonly QueryCatalogOption[];
}

/** The most of each part an API takes in one query. */
export interface QueryCatalogLimits {
  /** Nodes of the filter tree, its root included, and each value but a range's. */
  filterNodes?: number | undefined;
  /** Filters narrowing a grouping, over all its facets. */
  /** Facets in a grouping. */
  groupingFacets?: number | undefined;
  /** Attributes a selection returns, its metrics not counted. */
  selectingAttributes?: number | undefined;
  /** Attributes a sorting reaches, once its roots are expanded. */
  sortingAttributes?: null | number | undefined;
  /** Facets in a sorting. */
  sortingFacets?: number | undefined;
}

/** A link beside an option's note, such as a reference page. */
export interface QueryCatalogLink {
  href: string;
  label: string;
}

/** An option, with what its menu node has beyond it. */
export interface QueryCatalogNodeOption extends QueryCatalogOption {
  node?: QueryMenuNode | undefined;
}

/** One strip option, with what a reader needs to choose it. */
export interface QueryCatalogOption {
  /**
   * An option's own options; it can still be picked unless a folder.
   */
  children?: readonly QueryCatalogOption[] | undefined;
  /** A branch open from the start. */
  defaultOpen?: boolean | undefined;
  /** Listed, never picked; so is all beneath. */
  disabled?: boolean | undefined;
  /** A parent that only opens, never picked. */
  folder?: boolean | undefined;
  /** The heading its menu lists it under. */
  header?: string | undefined;
  /** Drawn in menus and facets, hidden from screen readers. */
  icon?: ReactNode;
  /** Searched, never shown. */
  keywords?: readonly string[] | undefined;
  /**
   * References opened in a new tab beside the note.
   */
  links?: readonly QueryCatalogLink[] | undefined;
  name: string;
  /**
   * What the option adds to its name.
   */
  note?: string | undefined;
  /**
   * A view's: what picking it sets, else the view is Custom.
   */
  query?: Partial<QueryState> | undefined;
  slug: string;
  /** Its facet's full text, as a path: the tooltip. */
  title?: string | undefined;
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

// Plain types, so this package does not import the decorated interface classes.
/** The query as the API takes it, with the page named. */
export interface QueryInputShape {
  filtering?: { root: QueryFilterNode };
  grouping?: { facets: string[] };
  pagination: { page: number; size: number };
  selecting?: { attributes: string[] };
  sorting?: { facets: QuerySortFacet[] };
  viewing?: { view: string };
}

/** How a change to the query moves through history. */
export interface QueryNavigationOptions {
  /** Replaces the history entry instead of adding one. */
  replace?: boolean;
  /** False keeps the reader where they are. */
  resetScroll?: boolean;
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

/** One way a search looks: an attribute, and how its text compares. */
export type QuerySearchWay = Pick<QueryFilterRule, "field" | "operator">;

/** An optional query slice, which the bar may remove. */
export type QuerySliceKey =
  | "filtering"
  | "grouping"
  | "pagination"
  | "selecting"
  | "sorting"
  | "viewing";

/** One sort facet: the field it orders by and its order. */
export interface QuerySortFacet {
  field: string;
  order: QuerySortOrder;
}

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

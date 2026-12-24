import type { QueryMenuNode } from "../query-menu-tree/query-menu-tree.types";
import type {
  QueryMenuOptions,
  QuerySortOrder,
  QueryStripAdditions,
} from "../query-strip/query-strip.types";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

// 🏷️ Types

/** A strip whose facets replace one pick each. */
export interface QueryBarFacetStripProperties extends QueryBarStripProperties {
  /**
   * Gives facet menus the ellipsis, acting on all of the strip's picks.
   */
  bulkFacets?: boolean | undefined;
}

/** Icons in place of the strips' own, by strip; null draws none. */
export type QueryBarIcons = Partial<
  Record<"layout" | "page" | "view" | QueryFoldableStrip, LucideIcon | null>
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
   * Hands over the whole next query, with only this strip's slice changed.
   */
  onChange: (next: QueryState) => void;
  value: QueryState;
}

/** Everything the strips can offer, supplied by the caller. */
export interface QueryCatalog {
  /** The levels drawn while the query names none. */
  defaultGroup?: readonly (readonly string[])[] | undefined;
  /**
   * How results order when the query names no sort.
   */
  defaultSort?: QuerySortLevel | undefined;
  /** Draws a grouping level's facet; absent, its groups name it. */
  describeLevel?:
    | ((slugs: readonly string[]) => QueryPickLook | undefined)
    | undefined;
  /**
   * Draws a pick `selects` lacks; absent, its slug names it.
   */
  describeSelect?: ((slug: string) => QueryPickLook | undefined) | undefined;
  displays: readonly QueryCatalogOption[];
  /**
   * Sets of sorts of which one applies at a time.
   */
  exclusiveSorts?: readonly (readonly string[])[] | undefined;
  fields: readonly QueryCatalogField[];
  groups: readonly QueryCatalogGroup[];
  layouts: readonly QueryCatalogOption[];
  /**
   * The most the API takes; absent, nothing is capped.
   */
  limits?: QueryCatalogLimits | undefined;
  /** The page sizes offered. */
  pageSizes?: readonly number[] | undefined;
  /** One pick always stays: the last cannot be removed or cleared. */
  requiresSelect?: boolean | undefined;
  /**
   * The run a pick moves within; absent, all picks share one.
   */
  selectRun?: ((slug: string) => string) | undefined;
  /**
   * The select strip's tree; its slugs are what `selecting` lists.
   */
  selects?: readonly QueryCatalogOption[] | undefined;
  /**
   * Sorts the API takes beside the fields.
   */
  sorts?: readonly QueryCatalogOption[] | undefined;
  views: readonly QueryCatalogOption[];
}

/** A heading options are gathered beneath, open from the start. */
export interface QueryCatalogCategory {
  icon?: ReactNode;
  name: string;
  /** What the category adds to its name. */
  note?: string | undefined;
}

/** A field, which a range filter can bound when numeric. */
export interface QueryCatalogField
  extends QueryCatalogOption, QueryRangeLimits {
  numeric: boolean;
  /**
   * Compares in words instead of ranging; a new rule takes the first.
   */
  operators?: readonly QueryNumberOperator[] | undefined;
}

/** A group, whose filters may arrive after the group is first drawn. */
export interface QueryCatalogGroup extends QueryCatalogOption {
  /**
   * Groups listed beneath, after its filters.
   */
  children?: readonly QueryCatalogGroup[] | undefined;
  /**
   * Absent until loaded; the filter menu asks for them on expanding.
   */
  filters?: readonly QueryCatalogOption[] | undefined;
  /** Leads its filters' slugs in a level, where bare ones repeat. */
  levelPrefix?: string | undefined;
  /** What the search box of its filters says. */
  placeholder?: string | undefined;
}

/** The most of each part an API takes in one query. */
export interface QueryCatalogLimits {
  /** Nodes of the filter tree, its root included. */
  filterNodes?: number | undefined;
  /** Filters in a grouping, over all its levels. */
  groupingFilters?: number | undefined;
  /** Levels in a grouping. */
  groupingLevels?: number | undefined;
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
   * The heading it is listed beneath; none leaves it at the top.
   */
  category?: QueryCatalogCategory | string | undefined;
  /**
   * A group's filter's own filters; it can still be picked unless a folder.
   */
  children?: readonly QueryCatalogOption[] | undefined;
  /** A branch open from the start. */
  defaultOpen?: boolean | undefined;
  /** Listed, never picked; so is all beneath. */
  disabled?: boolean | undefined;
  /** A parent that only opens, never picked. */
  folder?: boolean | undefined;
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
  /** A branch whose box picks every leaf beneath, never itself. */
  picksLeaves?: boolean | undefined;
  /**
   * A view's: what picking it sets, else the view is Custom.
   */
  query?: Partial<QueryState> | undefined;
  slug: string;
  /** Its facet's full text, as a path: the tooltip. */
  title?: string | undefined;
}

/** One node of a filter tree: exactly one key is set. */
export type QueryFilterNode =
  | { and: QueryFilterNode[] }
  | { filter: string }
  | { not: QueryFilterNode }
  | { or: QueryFilterNode[] }
  | { range: QueryRangeBounds & { field: string } };

/** One filter facet: a group's filters, or a field's range or comparison. */
export type QueryFilterRule =
  | QueryNumberFilter
  | (QueryRangeFilter & { field: string })
  | {
      filters: readonly string[];
      group: string;
      operator: "any" | "none";
    };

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
  grouping?: { levels: string[][] };
  pagination: { page: number; size: number };
  sorting?: { levels: QuerySortLevel[] };
  viewing?: { view: string };
}

/** A field compared with typed numbers. */
export interface QueryNumberFilter {
  field: string;
  operator: QueryNumberOperator;
  /** Both ends for a between, else one; fewer is unfinished. */
  values: readonly number[];
}

/** How a numeric field is compared; between keeps both ends. */
export type QueryNumberOperator =
  | "between"
  | "eq"
  | "gt"
  | "gte"
  | "lt"
  | "lte"
  | "neq"
  | "not_between";

/** The values a change adds and takes away, each once. */
export interface QueryPickChanges {
  added: readonly string[];
  removed: readonly string[];
}

/** How a pick's facet is drawn. */
export type QueryPickLook = Pick<QueryCatalogOption, "icon" | "name" | "title">;

/** A range's bounds, either open when absent. */
export interface QueryRangeBounds {
  end?: number;
  start?: number;
}

/** Bounds a range rule keeps, or with `outside` leaves out. */
export interface QueryRangeFilter extends QueryRangeBounds {
  /** Everything not in [start, end), records with no value included. */
  outside?: boolean;
}

/** What a range's typed bounds must keep to. */
export interface QueryRangeLimits {
  maximum?: number | undefined;
  minimum?: number | undefined;
  /** The spacing of allowed values; any when absent. */
  step?: number | undefined;
}

/** An optional query slice, which the bar may remove. */
export type QuerySliceKey =
  | "filtering"
  | "grouping"
  | "pagination"
  | "selecting"
  | "sorting"
  | "viewing";

/** One sort level: the field it orders by and its order. */
export interface QuerySortLevel {
  field: string;
  order: QuerySortOrder;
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
   * Each level's slugs from the `groups` tree, outermost first.
   */
  grouping?: undefined | { levels: readonly (readonly string[])[] };
  layout: string;
  /**
   * Each opened heading's page, by its `>`-joined path; never sent.
   */
  open?: Readonly<Record<string, number>> | undefined;
  pagination?: undefined | { page: number; size: number };
  /**
   * What is selected, in order: absent means the default, empty nothing.
   */
  selecting?: readonly string[] | undefined;
  sorting?: undefined | { levels: readonly QuerySortLevel[] };
  viewing?: undefined | { view: string };
}

import type { QueryMenuNode } from "../query-menu-tree/query-menu-tree.types";
import type {
  QueryMenuOptions,
  QuerySortOrder,
  QueryStripAdditions,
  RenderStripInPlace,
} from "../query-strip/query-strip.types";
import type { Attribute } from "./components/attribute-menu/attribute-menu.types";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

// 🏷️ Types

/** What a strip that reads either catalog takes. */
export interface AnyCatalogStripProperties extends Omit<
  QueryBarStripProperties,
  "catalog"
> {
  catalog: AnyQueryCatalog;
  /** Draws the strip's menu in place, for the sheet. */
  renderInPlace?: RenderStripInPlace | undefined;
}

/** A catalog of either shape, while sites move to the shared one. */
export type AnyQueryCatalog = AttributeCatalog | QueryCatalog;

/** A catalog whose attributes are shaped as every API returns them. */
export interface AttributeCatalog extends Omit<QueryCatalog, "attributes"> {
  attributes: readonly Attribute[];
  /** False where nothing is ranked, so relevance is never a sort. */
  isRanked?: boolean | undefined;
  /** The icon an attribute stands for, drawn in menus and facets. */
  toIcon?: ((attribute: Attribute) => ReactNode) | undefined;
}

/** One thing a query can name, and the strips that offer it. */
export interface QueryAttribute extends QueryCatalogOption {
  /**
   * Free values, filtered by operator rather than picked.
   */
  continuous?:
    | (QueryRangeLimits & {
        kind: "number";
        /** Compares in words instead of ranging; a new rule takes the first. */
        operators?: readonly QueryNumberOperator[] | undefined;
      })
    | undefined
    | { kind: "text"; operators: readonly QueryOperator[] };
  /**
   * A set of options to pick from.
   */
  discrete?: undefined | { options?: readonly QueryCatalogOption[] };
  /**
   * The slugs of attributes the Group, Select and Sort menus list it beneath.
   */
  parents?: readonly string[] | undefined;
  /** Makes its filter required, giving the default rule. */
  required?: undefined | { rule: QueryFilterRule };
  /**
   * The Select menu's branch for it, and a note shown there instead.
   */
  select?:
    | undefined
    | { heading?: string | undefined; note?: string | undefined };
  strips: readonly QueryFoldableStrip[];
}

/** An option as a menu lists it, perhaps beneath others. */
export interface QueryAttributeRow extends QueryCatalogNodeOption {
  parents?: readonly string[] | undefined;
  select?: QueryAttribute["select"];
  strips?: QueryAttribute["strips"] | undefined;
}

/** Icons in place of the strips' own, by strip; null draws none. */
export type QueryBarIcons = Partial<
  Record<
    "display" | "layout" | "page" | "view" | QueryFoldableStrip,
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
  /** The levels drawn while the query lists none. */
  defaultGroup?: readonly (readonly string[])[] | undefined;
  /**
   * How results order when the query names no sort.
   */
  defaultSort?: QuerySortLevel | undefined;
  /** Draws a level's facet; absent, its entries name it. */
  describeLevel?:
    | ((entries: readonly string[]) => QueryPickLook | undefined)
    | undefined;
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
  views: readonly QueryCatalogOption[];
}

/** The most of each part an API takes in one query. */
export interface QueryCatalogLimits {
  /** Nodes of the filter tree, its root included, and each value but a range's. */
  filterNodes?: number | undefined;
  /** Filters narrowing a grouping, over all its levels. */
  groupingFilters?: number | undefined;
  /** Levels in a grouping. */
  groupingLevels?: number | undefined;
  /** Attributes a selection returns, its metrics not counted. */
  selectingAttributes?: number | undefined;
  /** Attributes a sorting reaches, once its roots are expanded. */
  sortingAttributes?: null | number | undefined;
  /** Levels in a sorting. */
  sortingLevels?: number | undefined;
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
   * The one it is listed beneath; none leaves it at the top.
   */
  category?: string | undefined;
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
  /** Picked only by itself, never in bulk. */
  solo?: boolean | undefined;
  /** Its facet's full text, as a path: the tooltip. */
  title?: string | undefined;
}

/** A comparison of one attribute with some values. */
export interface QueryFilterCondition {
  field: string;
  /** Worded comparisons are their application's to send. */
  operator: Exclude<QueryOperator, Exclude<QueryNumberOperator, "BETWEEN">>;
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

/** A strip that can fold its facets into a count. */
export type QueryFoldableStrip = "filter" | "group" | "select" | "sort";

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

/** How a number is compared; a between takes both ends. */
export type QueryNumberOperator =
  | "BETWEEN"
  | "EQ"
  | "GT"
  | "GTE"
  | "LT"
  | "LTE"
  | "NEQ"
  | "NOT_BETWEEN";

/** How a condition compares, named as the GraphQL enum is. */
export type QueryOperator =
  | "ALL_OF"
  | "ANY"
  | "AT_LEAST"
  | "AT_MOST"
  | "CONTAINS"
  | "GREATER_THAN"
  | "IS"
  | "LESS_THAN"
  | "MATCHES"
  | "MEANS"
  | "SIMILAR_TO"
  | "STARTS_WITH"
  | QueryNumberOperator;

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
   * `levels` of one attribute each, narrowed by `attribute/option` filters; or
   * `lists` of the attributes and options each level holds.
   */
  grouping?:
    | undefined
    | {
        filters?: never;
        levels?: never;
        lists: readonly (readonly string[])[];
      }
    | {
        filters?: readonly string[];
        levels: readonly string[];
        lists?: never;
      };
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

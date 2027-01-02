import {
  ArrowUpDown,
  Eye,
  Filter,
  Layers,
  LayoutDashboard,
  ListTree,
  MousePointer2,
  PanelBottom,
  SlidersHorizontal,
} from "lucide-react";
import { createElement } from "react";

import type { QueryMenuOptions } from "../query-strip/query-strip.types";
import type {
  Attribute,
  AttributeStrip,
} from "./components/attribute-menu/attribute-menu.types";
import type {
  QueryBarIcons,
  QueryCatalogOption,
  QueryOperator,
  QuerySliceKey,
  QuerySortFacet,
} from "./query-bar.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The strips over the attributes, in drawing order. */
export const ARRANGEMENT_STRIPS: readonly AttributeStrip[] = [
  "select",
  "group",
  "sort",
  "filter",
];

/** An attribute no menu offers, for one to say what it is. */
export const BARE_ATTRIBUTE = {
  isDisabled: false,
  isFilterable: false,
  isFilteringRequired: false,
  isGroupable: false,
  isMultivalued: false,
  isSelectable: false,
  isSortable: false,
  note: "",
  parents: [],
} satisfies Partial<Attribute>;

/** Starts a caller's row's value in a menu, apart from the catalog's. */
export const CALLER_PREFIX = "caller:";

/** The view strip's name for a query no view matches, never offered. */
export const CUSTOM_VIEW: QueryCatalogOption = {
  name: "Custom",
  slug: "custom",
};

/** The display that folds the strips into buttons over a sheet. */
export const COMPACT_DISPLAY: QueryCatalogOption = {
  icon: createElement(PanelBottom, { "aria-hidden": "true" }),
  name: "Compact query controls",
  note: "A few buttons in place of the strips.",
  slug: "compact",
};

/** Starts a metric's slug among the attributes, which may share it. */
export const METRIC_PREFIX = "metric:";

/** What a failed read says, on the row that asks again. */
export const LOAD_FAILED_WORDS = "Could not load. Retry";

/** The rows a page holds when the query names none. */
export const DEFAULT_PAGE_SIZE = 50;

/** Every strip without its icon. */
export const NO_ICONS: QueryBarIcons = {
  filter: null,
  group: null,
  layout: null,
  page: null,
  select: null,
  settings: null,
  sort: null,
  view: null,
};

/** The slices whose change leaves the same results, so the page stays. */
export const PAGE_KEEPING_SLICES: ReadonlySet<QuerySliceKey> = new Set([
  "pagination",
  "selecting",
]);

/** The rows per page the page strip offers. */
export const PAGE_SIZES = [25, 50, 100] as const;

/** The slug of the sort by how well results match. */
export const RELEVANCE_SORT = "relevance";

/** How results order while a scored rule has a value. */
export const RELEVANCE_DEFAULT: QuerySortFacet = {
  field: RELEVANCE_SORT,
  order: "DESCENDING",
};

/** The relevance sort, where the catalog does not describe it. */
export const RELEVANCE_OPTION: QueryCatalogOption = {
  name: "Relevance",
  note: "How well results match the search, best first.",
  slug: RELEVANCE_SORT,
};

/** Milliseconds typing must pause before the search box writes. */
export const SEARCH_DELAY = 300;

/** The API's limit on the characters of one value of a condition. */
export const VALUE_MAXIMUM_LENGTH = 256;

/** The name the search box's rules share. */
export const SEARCH_EITHER = "search";

/** The icon each strip's opener draws, on a phone too. */
export const STRIP_ICONS = {
  filter: Filter,
  group: ListTree,
  layout: LayoutDashboard,
  page: Layers,
  select: MousePointer2,
  settings: SlidersHorizontal,
  sort: ArrowUpDown,
  view: Eye,
} satisfies QueryBarIcons;

/** How the picking strips' menus search, unless a caller says otherwise. */
export const STRIP_MENUS = {
  layout: {
    noteBranches: true,
    pickOnEnter: true,
    placeholder: "Search layouts…",
  },
  settings: {
    noteBranches: true,
    pickOnEnter: true,
    placeholder: "Search settings…",
  },
  view: {
    noteBranches: true,
    pickOnEnter: true,
    placeholder: "Search views…",
  },
} as const satisfies Record<string, QueryMenuOptions>;

/** Every strip in the bar's order, which the sheet reverses. */
export const STRIP_ORDER: readonly (keyof typeof STRIP_ICONS)[] = [
  "settings",
  "layout",
  "view",
  "select",
  "group",
  "sort",
  "filter",
  "page",
];

/** What each strip's search box says while empty. */
export const STRIP_PLACEHOLDERS: Readonly<Record<AttributeStrip, string>> = {
  filter: "Filter by…",
  group: "Group by…",
  select: "Select…",
  sort: "Sort by…",
};

/** The operators whose values are options picked from the field. */
export const PICKING_OPERATORS: ReadonlySet<QueryOperator> = new Set([
  "ALL_OF",
  "ANY",
  "IS",
]);

/** The operators whose matches have a score. */
export const SCORED_OPERATORS: ReadonlySet<QueryOperator> = new Set([
  "MATCHES",
  "MEANS",
  "SIMILAR_TO",
]);

/** The operators whose matches have a score only beside an alternative. */
export const ALTERNATIVE_SCORED_OPERATORS: ReadonlySet<QueryOperator> = new Set(
  ["CONTAINS", "STARTS_WITH"],
);

/** The strips that list an attribute's values too. */
export const VALUED_STRIPS: ReadonlySet<AttributeStrip> = new Set([
  "filter",
  "select",
]);

/** The operators whose rules are finished with no value. */
export const VALUE_OPTIONAL_OPERATORS: ReadonlySet<QueryOperator> = new Set([
  "ANY",
]);

/** The slices a view is matched by. */
export const VIEW_SLICES: ReadonlySet<string> = new Set([
  "filtering",
  "grouping",
  "sorting",
]);

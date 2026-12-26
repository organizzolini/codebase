import {
  ArrowLeftRight,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Equal,
  EqualNot,
} from "lucide-react";

import type { AttributeStrip } from "./components/attribute-menu/attribute-menu.types";
import type {
  QueryBarIcons,
  QueryCatalogOption,
  QueryNumberOperator,
  QueryOperator,
  QuerySliceKey,
  QuerySortLevel,
} from "./query-bar.types";
import type { LucideIcon } from "lucide-react";

// 🔐 Private Constants

// 🔑 Public Constants

/** The strips over the shared attributes, in drawing order. */
export const ARRANGEMENT_STRIPS: readonly AttributeStrip[] = [
  "group",
  "sort",
  "filter",
];

/** Starts a caller's row's value in a menu, apart from the catalog's. */
export const CALLER_PREFIX = "caller:";

/** Starts the value of a category's branch, which is never picked. */
export const CATEGORY_PREFIX = "category:";

/** Starts the value of an attribute that is only a folder. */
export const FOLDER_PREFIX = `${CATEGORY_PREFIX}parent:`;

/** The view strip's option while no preset view is picked. */
export const CUSTOM_VIEW: QueryCatalogOption = {
  name: "Custom",
  note: "Only what you choose, with no preset beneath.",
  slug: "custom",
};

/** The display that folds the strips into buttons over a sheet. */
export const COMPACT_DISPLAY: QueryCatalogOption = {
  name: "Compact query controls",
  note: "A few buttons in place of the strips.",
  slug: "compact",
};

/** What a failed read says, on the row that asks again. */
export const LOAD_FAILED_WORDS = "Could not load. Retry";

/** The rows a page holds when the query names none. */
export const DEFAULT_PAGE_SIZE = 50;

/** Every strip without its icon. */
export const NO_ICONS: QueryBarIcons = {
  display: null,
  filter: null,
  group: null,
  layout: null,
  page: null,
  select: null,
  sort: null,
  view: null,
};

/** Each comparison's words, icon and how many values it takes. */
export const NUMBER_OPERATORS: Readonly<
  Record<QueryNumberOperator, { count: 1 | 2; icon: LucideIcon; name: string }>
> = {
  BETWEEN: { count: 2, icon: ArrowLeftRight, name: "is between" },
  EQ: { count: 1, icon: Equal, name: "equals" },
  GT: { count: 1, icon: ChevronRight, name: "is greater than" },
  GTE: { count: 1, icon: ChevronsRight, name: "is at least" },
  LT: { count: 1, icon: ChevronLeft, name: "is less than" },
  LTE: { count: 1, icon: ChevronsLeft, name: "is at most" },
  NEQ: { count: 1, icon: EqualNot, name: "does not equal" },
  NOT_BETWEEN: { count: 2, icon: ArrowLeftRight, name: "is not between" },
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
export const RELEVANCE_DEFAULT: QuerySortLevel = {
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

/** What each strip's search box says while empty. */
export const STRIP_PLACEHOLDERS: Readonly<
  Record<"filter" | "group" | "sort", string>
> = {
  filter: "Filter by…",
  group: "Group by…",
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

/** The operators whose rules are finished with no value. */
export const VALUE_OPTIONAL_OPERATORS: ReadonlySet<QueryOperator> = new Set([
  "ANY",
]);

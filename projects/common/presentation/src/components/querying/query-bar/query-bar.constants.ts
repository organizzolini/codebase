import type {
  QueryBarIcons,
  QueryCatalogOption,
  QueryOperator,
  QuerySliceKey,
  QuerySortLevel,
} from "./query-bar.types";

// 🔐 Private Constants

// 🔑 Public Constants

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

/** The operators whose matches have a score. */
export const SCORED_OPERATORS: ReadonlySet<QueryOperator> = new Set([
  "MATCHES",
  "MEANS",
  "SIMILAR_TO",
]);

import type {
  QueryBarIcons,
  QueryCatalogOption,
  QuerySliceKey,
} from "./query-bar.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Starts a caller's row's value in a menu, apart from the catalog's. */
export const CALLER_PREFIX = "caller:";

/** Starts the value of a category's branch, which is never picked. */
export const CATEGORY_PREFIX = "category:";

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

import type { QuerySliceKey } from "./query-bar.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The rows a page holds when the query names none. */
export const DEFAULT_PAGE_SIZE = 50;

/** The slices whose change leaves the same results, so the page stays. */
export const PAGE_KEEPING_SLICES: ReadonlySet<QuerySliceKey> = new Set([
  "pagination",
  "selecting",
]);

/** The rows per page the page strip offers. */
export const PAGE_SIZES = [25, 50, 100] as const;

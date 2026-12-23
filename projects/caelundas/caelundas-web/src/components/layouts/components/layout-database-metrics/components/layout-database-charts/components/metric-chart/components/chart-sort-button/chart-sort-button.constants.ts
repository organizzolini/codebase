import type { SortDirection } from "../../../../../../../../../query-bar/components/sort-strip/sort-strip.types";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * How each way of sorting is said.
 */
export const SORT_DIRECTIONS: Readonly<Record<SortDirection, string>> = {
  ASC: "ascending",
  DESC: "descending",
};

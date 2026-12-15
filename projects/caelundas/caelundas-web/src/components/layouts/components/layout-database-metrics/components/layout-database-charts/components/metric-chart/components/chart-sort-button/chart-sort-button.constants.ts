import type { SortDirection } from "../../../../../../../../../../graphql/generated/operations";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * How each way of sorting is said.
 */
export const SORT_DIRECTIONS: Readonly<Record<SortDirection, string>> = {
  ASC: "ascending",
  DESC: "descending",
};

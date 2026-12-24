import type { SortOrder } from "../../../../../../../../../../graphql/generated/operations";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * How each way of sorting is said.
 */
export const SORT_DIRECTIONS: Readonly<Record<SortOrder, string>> = {
  ASCENDING: "ascending",
  DESCENDING: "descending",
};

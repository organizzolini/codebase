import type { QuerySortLevel } from "../../../components/querying/query-bar/components/sort-strip/sort-strip.types";

// 🏷️ Types

/**
 * The link's sort levels, with the handlers that write or clear them.
 */
export interface UseSortQueryResult {
  /** Whether the link names no sort. */
  isDefault: boolean;
  /** Writes the sort levels, none (or none with a key) for the default, from the first page. */
  onChange: (sort: readonly QuerySortLevel[]) => void;
  /** Clears the sort to the default. */
  onReset: () => void;
  /** The sort levels the link names, none by default. */
  value: readonly QuerySortLevel[];
}

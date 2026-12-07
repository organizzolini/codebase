import type { GroupSort } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-tree/event-group-tree.types";

// 🏷️ Types

/**
 * The link's sort, and the handler that writes it.
 */
export interface UseSortingResult {
  handleSortChange: (sort: readonly GroupSort[] | undefined) => void;
  sort: readonly GroupSort[] | undefined;
}

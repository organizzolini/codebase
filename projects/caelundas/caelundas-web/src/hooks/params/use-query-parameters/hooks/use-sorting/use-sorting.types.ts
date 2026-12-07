import type { EventSortLevelInput } from "../../../../../graphql/generated/operations";

// 🏷️ Types

/**
 * The link's sort levels, and the handler that writes them.
 */
export interface UseSortingResult {
  handleSortChange: (sort: readonly EventSortLevelInput[] | undefined) => void;
  sort: readonly EventSortLevelInput[] | undefined;
}

import type { EventFilterQuery } from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { EventGroupLevelInput } from "../../../../../graphql/generated/operations";

// 🏷️ Types

/**
 * The filter a grouping's owned rules edit.
 */
export interface UseGroupingOptions {
  effectiveFilter?: EventFilterQuery | undefined;
}

/**
 * The link's grouping and the handler that writes it.
 */
export interface UseGroupingResult {
  grouping: readonly EventGroupLevelInput[];
  handleGroupingChange: (grouping: readonly EventGroupLevelInput[]) => void;
  /** Whether the link names no grouping. */
  isDefault: boolean;
}

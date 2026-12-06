import type { EventFilterQuery } from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { EventGrouping } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";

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
  grouping: EventGrouping;
  handleGroupingChange: (grouping: EventGrouping) => void;
  /** Whether the link names no grouping. */
  isDefault: boolean;
}

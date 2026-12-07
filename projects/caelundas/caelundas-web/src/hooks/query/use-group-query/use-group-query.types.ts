import type { EventFilterQuery } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { EventGroupLevelInput } from "../../../graphql/generated/operations";

// 🏷️ Types

/**
 * The filter a grouping's owned rules edit.
 */
export interface UseGroupQueryOptions {
  effectiveFilter?: EventFilterQuery | undefined;
}

/**
 * The link's grouping, with the handlers that write or clear it.
 */
export interface UseGroupQueryResult {
  /** Whether the link names no grouping. */
  isDefault: boolean;
  /** Writes a grouping, and mirrors its tags as filter rules. */
  onChange: (grouping: readonly EventGroupLevelInput[]) => void;
  /** Clears the grouping to the default. */
  onReset: () => void;
  /** The grouping levels the link names, none by default. */
  value: readonly EventGroupLevelInput[];
}

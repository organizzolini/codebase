import type {
  EventFilterNode,
  EventFilterQuery,
} from "../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.types";

// 🏷️ Types

/**
 * Counts, compares and links event filter trees.
 */
export interface UseFilterTreeResult {
  /**
   * Counts the rules in a tree that are finished.
   */
  countActiveEventFilterRules: (node: EventFilterNode) => number;
  /**
   * Whether two filter trees hold the same content in any key order.
   */
  isSameEventFilter: (
    left: EventFilterQuery | undefined,
    right: EventFilterQuery | undefined,
  ) => boolean;
  /**
   * Keeps an empty tree: a link with none opens the default.
   */
  toLinkedEventFilter: (query: EventFilterQuery) => EventFilterQuery;
  // TODO: Declare what the hook returns.
}

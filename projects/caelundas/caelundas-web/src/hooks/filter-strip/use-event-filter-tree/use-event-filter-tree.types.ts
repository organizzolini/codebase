// 🏷️ Types

import type {
  EventFilterNode,
  EventFilterQuery,
  EventFilterRule,
} from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";

/**
 * How a filter tree is read.
 */
export interface UseEventFilterTreeResult {
  /**
   * How many rules in a tree are finished, however deeply nested.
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
   * The tree with its unfinished rules, and the groups they empty, left out.
   */
  omitDraftRules: (group: EventFilterQuery) => EventFilterQuery;
  /**
   * The values a rule holds as text, the empty ones dropped.
   */
  readRuleValues: (rule: Readonly<EventFilterRule>) => string[];
}

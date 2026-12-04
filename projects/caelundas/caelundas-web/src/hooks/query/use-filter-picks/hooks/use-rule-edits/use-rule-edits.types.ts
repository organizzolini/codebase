import type { EventQueryPick } from "../../../../../components/calendar-events/event-query-menu/event-query-menu.types";
import type {
  EventFilterNode,
  EventFilterRule,
} from "../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.types";

// 🏷️ Types

/**
 * Edits a filter's rules for a pick.
 */
export interface UseRuleEditsResult {
  /**
   * Whether the rule goes: its pick was on, and a many-valued rule holds nothing else.
   */
  isRemoved: (
    on: boolean,
    pick: Readonly<EventQueryPick>,
    value: EventFilterRule["value"],
  ) => boolean;
  /**
   * The rule's value after the pick: the pick's own, or for a many-valued one the rule's values with it added or taken out.
   */
  nextValue: (
    target: EventFilterRule | undefined,
    pick: Readonly<EventQueryPick>,
    on: boolean,
  ) => EventFilterRule["value"];
  /**
   * The nodes with the target swapped for the next rule, or dropped when there is none; with no target the next goes last.
   */
  replaceRule: (
    nodes: readonly EventFilterNode[],
    target: EventFilterRule | undefined,
    next: EventFilterRule | undefined,
  ) => EventFilterNode[];
  // TODO: Declare what the hook returns.
}

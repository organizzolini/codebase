import type {
  EventFilterNode,
  EventFilterRule,
} from "../../../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.types";
import type {
  EventGroupField,
  EventGrouping,
} from "../../../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";

// 🏷️ Types

/**
 * Holds isPickingLevel, listGroupPicks, readOwnedField, isSameValues, readValues.
 */
export interface UseOwnedValuesResult {
  /**
   * Whether two lists hold the same items in the same places.
   */
  isSameValues: (
    left: readonly unknown[],
    right: readonly unknown[],
  ) => boolean;
  /**
   * The tags each tag root's Group level picks, by root field; no level that picks none or spans every root.
   */
  listGroupPicks: (
    grouping: EventGrouping,
    fields: readonly EventGroupField[],
  ) => Map<string, string[]>;
  /**
   * The tag root a rule mirrors when the Group facet owns it: a `group:` id, plain "is any of".
   */
  readOwnedField: (node: Readonly<EventFilterNode>) => string | undefined;
  /**
   * The values a rule holds as text, the empty ones dropped.
   */
  readValues: (rule: Readonly<EventFilterRule>) => string[];
  // TODO: Declare what the hook returns.
}

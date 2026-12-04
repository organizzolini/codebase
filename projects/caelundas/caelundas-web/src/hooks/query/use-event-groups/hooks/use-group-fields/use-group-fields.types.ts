import type {
  EventGroupField,
  EventGrouping,
  EventGroupLevel,
} from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";

// 🏷️ Types

/**
 * Reads the root grouping and a field's first level.
 */
export interface UseGroupFieldsResult {
  /**
   * Every tag root as a level of its own, in order.
   */
  getRootGrouping: (fields: readonly EventGroupField[]) => EventGrouping;
  /**
   * A field's first level: a tag root's children, or the derived value.
   */
  toGroupLevel: (field: EventGroupField) => EventGroupLevel;
  // TODO: Declare what the hook returns.
}

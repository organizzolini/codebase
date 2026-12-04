import type {
  EventGroupField,
  EventGroupLevel,
} from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";

// 🏷️ Types

/**
 * Works out which levels a pick of tags wants.
 */
export interface UseLevelWantsResult {
  /**
   * The levels the ticked values ask for, by key.
   */
  wantLevels: (
    value: readonly string[],
    fields: readonly EventGroupField[],
  ) => Map<string, EventGroupLevel>;
  // TODO: Declare what the hook returns.
}

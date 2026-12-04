import type {
  EventGroupField,
  EventGroupLevel,
} from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { UseLevelWantsResult } from "../use-level-wants/use-level-wants.types";

// 🏷️ Types

/**
 * What useLevelPlace needs from the hooks beside it.
 */
export interface UseLevelPlaceProperties {
  wantLevels: UseLevelWantsResult["wantLevels"];
}

/**
 * Places wanted levels into a grouping.
 */
export interface UseLevelPlaceResult {
  /**
   * What tells one level from another: its field and parent.
   */
  levelKey: (level: EventGroupLevel) => string;
  /**
   * The grouping the ticked values mean: kept levels keep their place.
   */
  toGrouping: (
    value: readonly string[],
    grouping: readonly EventGroupLevel[],
    fields: readonly EventGroupField[],
  ) => EventGroupLevel[];
  // TODO: Declare what the hook returns.
}

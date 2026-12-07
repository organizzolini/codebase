import type { LevelPainter } from "../../../../../components/calendar/events-calendar/components/calendar-color-schemes/calendar-color-schemes.types";
import type { EventGroupField } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";

// 🏷️ Types

/**
 * What paint values gives.
 */
export interface UsePaintValuesResult {
  /**
   * Colors a derived field by value, reading the keys.
   */
  paintValues: (field: EventGroupField, index: number) => LevelPainter;
}

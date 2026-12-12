import type { EventGroupField } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { LevelPainter } from "../../../../../components/querying/query-bar/components/query-data/components/data-color-schemes/calendar-color-schemes.types";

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

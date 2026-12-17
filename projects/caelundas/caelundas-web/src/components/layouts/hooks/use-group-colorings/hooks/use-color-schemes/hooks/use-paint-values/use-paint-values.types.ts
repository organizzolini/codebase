import type { EventGroupField } from "../../../../../../../query-bar/components/group-strip/hooks/use-group-query/event-groups.types";
import type { LevelPainter } from "../../../../calendar-color-schemes.types";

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

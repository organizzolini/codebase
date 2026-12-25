import type { EventGroupField } from "../../../../../../../query-bar/hooks/use-group-query/event-groups.types";
import type { LevelPainter } from "../../../../calendar-color-schemes.types";

// 🏷️ Types

/**
 * What paint attributes gives.
 */
export interface UsePaintAttributesResult {
  /**
   * Gives each group of a level a palette color.
   */
  paintAttributes: (
    level: readonly string[],
    fields: readonly EventGroupField[],
    offset: number,
  ) => LevelPainter;
}

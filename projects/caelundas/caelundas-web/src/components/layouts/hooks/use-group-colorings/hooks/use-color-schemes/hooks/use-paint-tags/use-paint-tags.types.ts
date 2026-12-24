import type { EventGroupField } from "../../../../../../../query-bar/hooks/use-group-query/event-groups.types";
import type { LevelPainter } from "../../../../calendar-color-schemes.types";

// 🏷️ Types

/**
 * What paint tags gives.
 */
export interface UsePaintTagsResult {
  /**
   * Gives each group of a level a palette color.
   */
  paintTags: (
    level: readonly string[],
    fields: readonly EventGroupField[],
    offset: number,
  ) => LevelPainter;
}

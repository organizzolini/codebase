import type { EventGroupLevelInput } from "../../../../../../../layout-groups-provider/hooks/use-group-levels/events-api.types";
import type { EventGroupField } from "../../../../../../../query-bar/components/group-strip/hooks/use-group-query/event-groups.types";
import type { LevelPainter } from "../../../../calendar-color-schemes.types";
import type { UseTagOptionResult } from "../use-tag-option/use-tag-option.types";

// 🏷️ Types

/**
 * What paint tags gives.
 */
export interface UsePaintTagsResult {
  /**
   * Gives each tag a level colors a palette color.
   */
  paintTags: (
    level: EventGroupLevelInput,
    field: EventGroupField,
    paint: Readonly<{
      offset: number;
      readDepth: UseTagOptionResult["readDepth"];
    }>,
  ) => LevelPainter;
}

import type { EventGroupField } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { LevelPainter } from "../../../../../components/querying/query-bar/components/query-data/components/data-color-schemes/calendar-color-schemes.types";
import type { EventGroupLevelInput } from "../../../../../graphql/generated/operations";
import type { UseTagOptionResult } from "../../../../controls/use-tag-option/use-tag-option.types";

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

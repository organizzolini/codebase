import type { EventGroupLevelInput } from "../../../../../../../layout-groups-provider/hooks/use-group-levels/events-api.types";
import type { EventGroupField } from "../../../../../../../query-bar/components/group-strip/hooks/use-group-query/event-groups.types";
import type {
  LevelPainter,
  PaintContext,
  PaintStep,
} from "../../../../calendar-color-schemes.types";
import type { UseTagOptionResult } from "../use-tag-option/use-tag-option.types";

// 🏷️ Types

/**
 * What the tag root painter gives.
 */
export interface UsePaintTagRootsResult {
  /**
   * Colors a tag, and the tags beneath it from its color.
   */
  paintNode: (context: PaintContext, step: PaintStep) => void;
  /**
   * Gives each tag root a palette color, its tags near.
   */
  paintTagRoots: (
    fields: readonly EventGroupField[],
    level: EventGroupLevelInput,
    paint: Readonly<{
      offset: number;
      readDepth: UseTagOptionResult["readDepth"];
    }>,
  ) => LevelPainter;
}

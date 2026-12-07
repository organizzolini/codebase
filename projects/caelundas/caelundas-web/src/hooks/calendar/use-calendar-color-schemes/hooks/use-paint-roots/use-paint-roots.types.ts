import type {
  LevelPainter,
  PaintContext,
  PaintStep,
} from "../../../../../components/calendar/events-calendar/components/calendar-color-schemes/calendar-color-schemes.types";
import type { EventGroupField } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { EventGroupLevelInput } from "../../../../../graphql/generated/operations";
import type { UseTagOptionResult } from "../../../../controls/use-tag-option/use-tag-option.types";

// 🏷️ Types

/**
 * What paint roots gives.
 */
export interface UsePaintRootsResult {
  /**
   * Colors a tag, and the tags beneath it from its color.
   */
  paintNode: (context: PaintContext, step: PaintStep) => void;
  /**
   * Gives each tag root a palette color, its tags near.
   */
  paintRoots: (
    fields: readonly EventGroupField[],
    level: EventGroupLevelInput,
    paint: Readonly<{
      offset: number;
      readDepth: UseTagOptionResult["readDepth"];
    }>,
  ) => LevelPainter;
}

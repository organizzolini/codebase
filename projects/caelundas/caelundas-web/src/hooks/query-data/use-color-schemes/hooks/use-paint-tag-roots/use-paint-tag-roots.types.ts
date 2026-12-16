import type { EventGroupField } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type {
  LevelPainter,
  PaintContext,
  PaintStep,
} from "../../../../../components/querying/query-bar/components/query-data/components/data-color-schemes/calendar-color-schemes.types";
import type { EventGroupLevelInput } from "../../../../../graphql/generated/operations";
import type { UseTagOptionResult } from "../../../../controls/use-tag-option/use-tag-option.types";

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

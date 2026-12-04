import type {
  EventGroupField,
  EventGroupLevel,
} from "../../../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { UseGroupFieldsResult } from "../../../../../use-event-groups/hooks/use-group-fields/use-group-fields.types";
import type { UseGroupStripResult } from "../../../../use-group-strip.types";
import type { UseStripItemsResult } from "../../../use-strip-items/use-strip-items.types";
import type { UseRunSpliceResult } from "../use-run-splice/use-run-splice.types";

// 🏷️ Types

/**
 * What useRunReplace needs from the hooks beside it.
 */
export interface UseRunReplaceProperties {
  getRootGrouping: UseGroupFieldsResult["getRootGrouping"];
  levelKey: UseGroupStripResult["levelKey"];
  toTagId: UseStripItemsResult["toTagId"];
  wantLevels: UseGroupStripResult["wantLevels"];
  withJoined: UseRunSpliceResult["withJoined"];
  withoutAllMoved: UseRunSpliceResult["withoutAllMoved"];
}

/**
 * Splices a run into a grouping and replaces it.
 */
export interface UseRunReplaceResult {
  /**
   * The grouping after a chip's tags are replaced by those ticked.
   */
  replaceGroupRun: (
    ticked: readonly string[],
    context: Readonly<{
      fields: readonly EventGroupField[];
      grouping: readonly EventGroupLevel[];
      /**
       * The indexes of the chip's levels in the grouping.
       */
      levels: readonly number[];
    }>,
  ) => EventGroupLevel[];
  // TODO: Declare what the hook returns.
}

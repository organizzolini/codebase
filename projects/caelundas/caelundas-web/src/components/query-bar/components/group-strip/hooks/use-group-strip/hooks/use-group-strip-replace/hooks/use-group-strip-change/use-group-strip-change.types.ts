import type { EventGroupLevelInput } from "../../../../../../../../../calendar-frame/events-api.types";
import type { UseGroupStripItemsResult } from "../../../../../../../../hooks/use-group-strip-items/use-group-strip-items.types";
import type { EventGroupField } from "../../../../../use-group-query/event-groups.types";

// 🏷️ Types

/** The values ticked before, and how new picks settle. */
export interface PickContext {
  previous: readonly string[];
  settleFieldPicks: UseGroupStripItemsResult["settleFieldPicks"];
}

/**
 * How ticked values change a grouping.
 */
export interface UseGroupStripChangeResult {
  /**
   * Whether levels are the default grouping.
   */
  isDefault: (
    levels: readonly EventGroupLevelInput[],
    fields: readonly EventGroupField[],
  ) => boolean;
  /**
   * The grouping the ticked values mean.
   */
  toGrouping: (
    value: readonly string[],
    grouping: readonly EventGroupLevelInput[],
    fields: readonly EventGroupField[],
  ) => EventGroupLevelInput[];
  /**
   * The grouping after a change, none when it is the default.
   */
  toGroupingChange: (
    next: readonly string[],
    context: Readonly<{
      fields: readonly EventGroupField[];
      grouping: readonly EventGroupLevelInput[];
    }>,
  ) => EventGroupLevelInput[];
  /**
   * The level each field's ticked values ask for.
   */
  wantLevels: (
    value: readonly string[],
    fields: readonly EventGroupField[],
    grouping: readonly EventGroupLevelInput[],
  ) => Map<string, EventGroupLevelInput>;
}

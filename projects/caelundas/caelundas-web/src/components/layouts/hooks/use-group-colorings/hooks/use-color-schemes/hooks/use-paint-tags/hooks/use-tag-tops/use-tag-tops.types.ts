import type { EventGroupLevelInput } from "../../../../../../../../../layout-groups-provider/hooks/use-group-levels/events-api.types";
import type { EventGroupField } from "../../../../../../../../../query-bar/components/group-strip/hooks/use-group-query/event-groups.types";
import type { TagNode } from "../../../../../../calendar-color-schemes.types";

// 🏷️ Types

/**
 * What the tag tops picker gives.
 */
export interface UseTagTopsResult {
  /**
   * The tags a level gives a palette color: those it picks, else the children of its parent.
   */
  pickTops: (
    level: EventGroupLevelInput,
    tree: Readonly<{
      depths: readonly number[];
      field: EventGroupField;
      roots: readonly TagNode[];
    }>,
  ) => Set<string>;
}

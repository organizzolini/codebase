import type { EventGroupLevelInput } from "../../../../../../../../../../graphql/generated/operations";
import type { EventGroupField } from "../../../../../../../../../query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { TagNode } from "../../../../../../../../../query-bar/components/query-data/components/data-color-schemes/calendar-color-schemes.types";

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

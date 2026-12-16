import type { EventGroupField } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { TagNode } from "../../../../../components/querying/query-bar/components/query-data/components/data-color-schemes/calendar-color-schemes.types";
import type { EventGroupLevelInput } from "../../../../../graphql/generated/operations";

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

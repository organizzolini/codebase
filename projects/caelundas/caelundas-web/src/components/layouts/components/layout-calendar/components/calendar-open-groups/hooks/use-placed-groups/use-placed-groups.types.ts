import type { LoadedGroup } from "../../../../../../../calendar-frame/events-api.types";
import type { EventGroupNode } from "../../../../../../../query-bar/hooks/use-group-query/event-groups.types";
import type { PlacedGroupsView } from "../../calendar-open-groups.types";

// 🏷️ Types

/**
 * What placedGroups gives.
 */
export interface UsePlacedGroupsResult {
  /**
   * A place's groups: those with events there, open ones holding them.
   */
  toPlacedGroups: (
    groups: readonly LoadedGroup[],
    view: Readonly<PlacedGroupsView>,
  ) => EventGroupNode[];
}

import type { CalendarEventRecord } from "../../../../../../../../../calendar-frame/events-api.types";
import type { EventGroupNode } from "../../../../../../../../../query-bar/hooks/use-group-query/event-groups.types";
import type { UseAttributeIndexResult } from "../../../../../../hooks/use-layout-calendar-groups/hooks/use-attribute-index/use-attribute-index.types";
import type { UseEventGroupKeysResult } from "../../../../../../hooks/use-layout-calendar-groups/hooks/use-event-group-keys/use-event-group-keys.types";
import type { UseEventGroupTimeResult } from "../../../../../../hooks/use-layout-calendar-groups/hooks/use-event-group-time/use-event-group-time.types";
import type { KeyedGroupsView } from "../../../../../../hooks/use-layout-calendar-groups/use-layout-calendar-groups.types";

// 🏷️ Types

/**
 * What keyed groups are read with.
 */
export type KeyTools = Pick<UseAttributeIndexResult, "createAttributeIndex"> &
  Pick<UseEventGroupKeysResult, "readGroupKeys"> &
  Pick<UseEventGroupTimeResult, "formatTimeKey">;

/**
 * What keyedGroups gives.
 */
export interface UseKeyedGroupsResult {
  /**
   * Groups events by their keys, a level at a time.
   */
  toKeyedGroups: (
    events: readonly CalendarEventRecord[],
    view: Readonly<KeyedGroupsView>,
  ) => EventGroupNode[];
}

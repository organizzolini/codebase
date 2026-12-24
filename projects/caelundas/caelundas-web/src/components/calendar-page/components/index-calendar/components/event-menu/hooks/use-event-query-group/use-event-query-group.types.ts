import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";
import type { EventGroupField } from "../../../../../../../query-bar/hooks/use-group-query/event-groups.types";
import type {
  EventQuerySections,
  EventQueryValue,
} from "../../event-menu.types";
import type { UseEventGroupTagsResult } from "../use-event-group-tags/use-event-group-tags.types";

// 🏷️ Types

/** What reading and changing a grouping needs. */
export interface GroupingContext {
  fields: readonly EventGroupField[];
  listChildTags: UseEventGroupTagsResult["listChildTags"];
}

/**
 * What the hook gives: the Group by choices of an event.
 */
export interface UseEventQueryGroupResult {
  /**
   * Lists the tags and periods an event can group by.
   */
  buildGroupSections: (
    event: Readonly<CalendarEventRecord>,
    query: Readonly<EventQueryValue>,
  ) => EventQuerySections;
}

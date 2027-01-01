import type { LoadedGroup } from "../../../../../calendar-frame/events-api.types";
import type { EventGroupNode } from "../../../../../query-bar/hooks/use-group-query/event-groups.types";
import type { CalendarLayoutProperties } from "../../layout-calendar.types";
import type { KeyedGroupsView } from "../use-layout-calendar-groups/use-layout-calendar-groups.types";
import type { UseNearWeeksResult } from "../use-near-weeks/use-near-weeks.types";

// 🏷️ Types

/**
 * The events of an hour layout, and how they are grouped.
 */
export interface UseNamedGroupsProperties extends Pick<
  CalendarLayoutProperties,
  "isDivided" | "layout" | "sort" | "timeZone"
> {
  fields: KeyedGroupsView["fields"];
  grouping: KeyedGroupsView["grouping"];
  near: Pick<UseNearWeeksResult, "days" | "events">;
  /**
   * The groups the layout's tree read.
   */
  read: LoadedGroup[] | null;
}

/**
 * What named groups gives.
 */
export interface UseNamedGroupsResult {
  /**
   * The groups a layout can open; none when it read none.
   */
  groups: EventGroupNode[] | LoadedGroup[] | null;
}

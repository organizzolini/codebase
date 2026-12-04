import type { CalendarEventRecord } from "../../../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventGrouping } from "../../../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { ClusteredEvents } from "../../calendar-clusters.types";

// 🏷️ Types

/** The clustered events, the open blocks, and the grouping. */
export interface UseOpenBlocksProperties {
  clustered: Pick<ClusteredEvents, "events" | "members">;
  expanded: ReadonlySet<string>;
  grouping: EventGrouping;
}

/**
 * The events to draw, open blocks grown to fit.
 */
export interface UseOpenBlocksResult {
  shown: CalendarEventRecord[];
}

import type { CalendarGroupsValue } from "../../../../../components/layouts/layout-calendar/layout-calendar.types";
import type { CalendarGroupReference } from "../../../../../components/querying/query-bar/components/query-data/components/data-groups/calendar-groups.types";
import type { CalendarEventRecord } from "../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { UseGroupBlockResult } from "../../../use-group-block/use-group-block.types";
import type { EventCalendarOccurrence } from "@codebase/presentation";

// 🏷️ Types

/**
 * The merged events and the header levels sizing their open blocks.
 */
export interface UseOpenBlocksProperties {
  events: readonly CalendarEventRecord[];
  /**
   * The group each cluster is of, by the cluster's id.
   */
  groups: ReadonlyMap<string, CalendarGroupReference>;
  /**
   * The levels a link names past the first, each nesting a header inside a block.
   */
  levels: number;
  /**
   * The events behind each cluster, by the cluster's id.
   */
  members: ReadonlyMap<string, readonly CalendarEventRecord[]>;
  /**
   * The open groups the calendar shares, and what toggles one in a place.
   */
  opening: Pick<CalendarGroupsValue, "expanded" | "toggle">;
  /**
   * Lays spans out as a time grid, to size an open block.
   */
  placeSpans: UseGroupBlockResult["placeSpans"];
}

/**
 * The open clusters, what opens one, and events with open ones grown.
 */
export interface UseOpenBlocksResult {
  /**
   * The ids of the clusters open, whose events are drawn beside them.
   */
  expanded: ReadonlySet<string>;
  /**
   * Opens a cluster that is pressed, or closes it when it was open.
   */
  handleEventClick: (occurrence: EventCalendarOccurrence) => void;
  /**
   * The events, each open block grown downward by the least that makes its cards legible, never past its day.
   */
  shown: CalendarEventRecord[];
}

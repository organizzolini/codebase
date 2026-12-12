import type { CalendarEventRecord } from "../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { UseGroupBlockResult } from "../../../use-group-block/use-group-block.types";
import type { EventCalendarOccurrence } from "@codebase/presentation";

// 🏷️ Types

/**
 * The merged events, and the header levels their open blocks are sized by.
 */
export interface UseOpenBlocksProperties {
  events: readonly CalendarEventRecord[];
  /**
   * The levels a link names past the first, each nesting a header inside a block.
   */
  levels: number;
  /**
   * The events behind each cluster, by the cluster's id.
   */
  members: ReadonlyMap<string, readonly CalendarEventRecord[]>;
  /**
   * Lays spans out as a time grid, to size an open block.
   */
  placeSpans: UseGroupBlockResult["placeSpans"];
}

/**
 * Which clusters are open, what opens one, and the events with the open ones grown.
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

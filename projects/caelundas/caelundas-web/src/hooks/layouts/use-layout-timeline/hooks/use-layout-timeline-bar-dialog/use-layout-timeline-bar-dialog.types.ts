import type { TimelineBar } from "../../../../../components/events/event-timeline/event-timeline.types";
import type { CalendarEventRecord } from "../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { GanttOccurrence } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🏷️ Types

/**
 * A clicked marker's events, and its dialog title.
 */
export interface OpenedBar {
  records: readonly CalendarEventRecord[];
  title: string;
}

/**
 * The dialog a clicked marker opens, and the handler that opens it.
 */
export interface UseLayoutTimelineBarDialogResult {
  /**
   * The dialog to draw, closed until a marker is clicked.
   */
  dialog: ReactNode;
  handleEventClick: (occurrence: GanttOccurrence<TimelineBar>) => void;
}

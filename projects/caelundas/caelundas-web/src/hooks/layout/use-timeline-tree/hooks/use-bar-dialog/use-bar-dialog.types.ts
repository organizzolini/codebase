import type { CalendarEventRecord } from "../../../../../components/calendar/events-calendar/components/calendar-loader/calendar-records.types";
import type { TimelineBar } from "../../../../../components/layouts/timeline/timeline.types";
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
export interface UseBarDialogResult {
  /**
   * The dialog to draw, closed until a marker is clicked.
   */
  dialog: ReactNode;
  handleEventClick: (occurrence: GanttOccurrence<TimelineBar>) => void;
}

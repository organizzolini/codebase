import type { CalendarEventRecord } from "../../../../../../../../../calendar-frame/events-api.types";
import type { DayOpener } from "../../../../../../layout-calendar.types";
import type { ReactNode } from "react";

// 🏷️ Types

/**
 * What the all-day row, headings and "+N more" lists draw from.
 */
export interface UseGridSectionsProperties {
  events: readonly CalendarEventRecord[];
  groupColors: ReadonlyMap<string, string> | undefined;
  onOpenDay: DayOpener | undefined;
  timeZone: string;
}

/**
 * The functions drawing the all-day row, headings and "+N more" lists.
 */
export interface UseGridSectionsResult {
  renderAllDaySection: (section: { days: Date[] }) => ReactNode;
  /**
   * A week's or day's heading; nothing for any other, which the calendar draws itself.
   */
  renderDayHeader: (heading: { day: Date; view: string }) => ReactNode;
  renderMoreContent: (properties: { day: Date }) => ReactNode;
}

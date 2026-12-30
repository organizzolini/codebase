import type { CalendarEventRecord } from "../../../../../../../../../calendar-frame/events-api.types";
import type { AllDayMode } from "../../../../../../components/calendar-all-day/calendar-all-day.types";
import type { DayOpener } from "../../../../../../layout-calendar.types";
import type { ReactNode } from "react";

// 🏷️ Types

/**
 * What the all-day row and the "+N more" lists draw from.
 */
export interface UseGridSectionsProperties {
  allDayMode: AllDayMode;
  events: readonly CalendarEventRecord[];
  /**
   * How much of one day's column shows.
   */
  getDayMode: (day: string) => AllDayMode;
  groupColors: ReadonlyMap<string, string> | undefined;
  onAllDayModeChange: (mode: AllDayMode) => void;
  onOpenDay: DayOpener | undefined;
  timeZone: string;
}

/**
 * The functions drawing the all-day row and "+N more" lists.
 */
export interface UseGridSectionsResult {
  renderAllDaySection: (section: { days: Date[] }) => ReactNode;
  renderMoreContent: (properties: { day: Date }) => ReactNode;
}

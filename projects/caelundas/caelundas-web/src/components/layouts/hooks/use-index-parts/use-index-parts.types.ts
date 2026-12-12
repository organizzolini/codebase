import type { UseCalendarViewportResult } from "../../../calendar-skeleton/hooks/use-calendar-viewport/use-calendar-viewport.types";
import type { UseEventsCalendarResult } from "./hooks/use-events-calendar/use-events-calendar.types";
import type { UseLayoutNamesResult } from "./hooks/use-layout-names/use-layout-names.types";

// 🏷️ Types

/**
 * What index parts gives.
 */
export interface UseIndexPartsResult {
  /**
   * The getDefaultLayout of useLayoutNames.
   */
  getDefaultLayout: UseLayoutNamesResult["getDefaultLayout"];
  /**
   * The isWideViewport of useCalendarViewport.
   */
  isWideViewport: UseCalendarViewportResult["isWideViewport"];
  /**
   * The readTimeZone of useEventsCalendar.
   */
  readTimeZone: UseEventsCalendarResult["readTimeZone"];
  /**
   * The subscribeToViewport of useCalendarViewport.
   */
  subscribeToViewport: UseCalendarViewportResult["subscribeToViewport"];
}

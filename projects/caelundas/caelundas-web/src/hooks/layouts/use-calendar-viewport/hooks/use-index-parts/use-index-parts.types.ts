import type { UseLayoutNamesResult } from "../../../../layout/use-layout-names/use-layout-names.types";
import type { UseEventsCalendarResult } from "../../../use-events-calendar/use-events-calendar.types";
import type { UseCalendarViewportResult } from "../../use-calendar-viewport.types";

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

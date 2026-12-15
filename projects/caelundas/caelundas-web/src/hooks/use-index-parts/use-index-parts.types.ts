import type { UseCalendarViewportResult } from "./hooks/use-calendar-viewport/use-calendar-viewport.types";
import type { UseLayoutNamesResult } from "./hooks/use-layout-names/use-layout-names.types";
import type { UseLayoutsResult } from "./hooks/use-layouts/use-layouts.types";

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
   * The readTimeZone of useLayouts.
   */
  readTimeZone: UseLayoutsResult["readTimeZone"];
  /**
   * The subscribeToViewport of useCalendarViewport.
   */
  subscribeToViewport: UseCalendarViewportResult["subscribeToViewport"];
}

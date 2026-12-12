import type { UseLayoutNamesResult } from "../../../../layout/use-layout-names/use-layout-names.types";
import type { UseLayoutsResult } from "../../../use-layouts/use-layouts.types";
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
   * The readTimeZone of useLayouts.
   */
  readTimeZone: UseLayoutsResult["readTimeZone"];
  /**
   * The subscribeToViewport of useCalendarViewport.
   */
  subscribeToViewport: UseCalendarViewportResult["subscribeToViewport"];
}

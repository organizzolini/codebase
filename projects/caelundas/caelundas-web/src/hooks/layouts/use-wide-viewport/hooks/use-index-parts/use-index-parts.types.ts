import type { UseLayoutNamesResult } from "../../../use-layout-names/use-layout-names.types";
import type { UseLayoutsResult } from "../../../use-layouts/use-layouts.types";
import type { UseWideViewportResult } from "../../use-wide-viewport.types";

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
   * The isWideViewport of useWideViewport.
   */
  isWideViewport: UseWideViewportResult["isWideViewport"];
  /**
   * The readTimeZone of useLayouts.
   */
  readTimeZone: UseLayoutsResult["readTimeZone"];
  /**
   * The subscribeToViewport of useWideViewport.
   */
  subscribeToViewport: UseWideViewportResult["subscribeToViewport"];
}

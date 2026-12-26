import type { CalendarSymbols } from "../../../../../calendar-page/components/index-calendar/components/event-glyphs/calendar-symbols.types";
import type { SkyfieldLinkCamera } from "../../use-skyfield-camera.types";

// 🏷️ Types

/**
 * What useSkyfieldCameraTarget returns.
 */
export interface UseSkyfieldCameraTargetResult {
  /**
   * How the link draws symbols.
   */
  symbols: CalendarSymbols;
  /**
   * The link's camera pose.
   */
  target: SkyfieldLinkCamera;
}

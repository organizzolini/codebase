import type { CalendarSymbols } from "../../../../../calendar-page/components/index-calendar/components/event-glyphs/calendar-symbols.types";
import type {
  SkyfieldCommitted,
  SkyfieldOptions,
} from "../../../use-skyfield/use-skyfield.types";
import type {
  SkyfieldLinkCamera,
  SkyfieldMotionState,
} from "../../use-skyfield-camera.types";
import type { UseSkyfieldIncomingResult } from "../use-skyfield-incoming/use-skyfield-incoming.types";
import type { UseSkyfieldMotionLoopResult } from "../use-skyfield-motion/hooks/use-skyfield-motion-loop/use-skyfield-motion-loop.types";

// 🏷️ Types

/**
 * What the frames are redrawn from.
 */
export interface SkyfieldRedrawParameters extends Readonly<
  Pick<UseSkyfieldIncomingResult, "receiveMap" | "receiveSky"> &
    Pick<UseSkyfieldMotionLoopResult, "renderMotionFrame" | "startMotionLoop">
> {
  /**
   * The motion being drawn.
   */
  motionReference: { readonly current: SkyfieldMotionState };
  /**
   * How the link draws the sky.
   */
  options: Readonly<SkyfieldOptions>;
  /**
   * The sky to draw.
   */
  sky: SkyfieldCommitted | undefined;
  /**
   * How symbols are drawn.
   */
  symbols: CalendarSymbols;
  /**
   * The link's camera pose.
   */
  target: Readonly<SkyfieldLinkCamera>;
}

/** The hook only runs effects, so returns nothing. */
export type UseSkyfieldCameraRedrawResult = Record<string, never>;

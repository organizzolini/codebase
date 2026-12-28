import type { CalendarSymbols } from "../../../../../calendar-page/components/index-calendar/components/event-glyphs/calendar-symbols.types";
import type { UseSkyfieldPlaybackResult } from "../../../../components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback.types";
import type {
  SkyfieldCommitted,
  SkyfieldOptions,
} from "../../../use-skyfield/use-skyfield.types";
import type {
  SkyfieldLinkCamera,
  SkyfieldMotionState,
} from "../../use-skyfield-camera.types";
import type { UseSkyfieldEasingResult } from "../use-skyfield-motion/hooks/use-skyfield-easing/use-skyfield-easing.types";
import type { UseSkyfieldMotionLoopResult } from "../use-skyfield-motion/hooks/use-skyfield-motion-loop/use-skyfield-motion-loop.types";
import type { UseSkyfieldMotionTargetsResult } from "../use-skyfield-motion/hooks/use-skyfield-motion-targets/use-skyfield-motion-targets.types";

// 🏷️ Types

/**
 * What an incoming sky is taken with.
 */
export type IncomingReads = Omit<
  UseSkyfieldMotionTargetsResult,
  "sampleAndApplyPlaybackFrame"
> &
  Pick<UseSkyfieldEasingResult, "prefersReducedMotion" | "shortestAngleDelta"> &
  Pick<UseSkyfieldPlaybackResult, "getSkyfieldPlayback">;

/**
 * What the frames are redrawn from.
 */
export interface SkyfieldRedrawParameters extends Readonly<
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

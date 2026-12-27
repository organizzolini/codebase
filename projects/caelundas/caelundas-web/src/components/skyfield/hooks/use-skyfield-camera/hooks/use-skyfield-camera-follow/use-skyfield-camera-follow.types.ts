import type {
  SkyfieldLinkCamera,
  SkyfieldMotionState,
} from "../../use-skyfield-camera.types";
import type { UseSkyfieldMotionLoopResult } from "../use-skyfield-motion/hooks/use-skyfield-motion-loop/use-skyfield-motion-loop.types";

// 🏷️ Types

/**
 * What the camera follows.
 */
export interface SkyfieldFollowParameters extends Readonly<
  Pick<
    UseSkyfieldMotionLoopResult,
    "createPlaybackListener" | "renderMotionFrame" | "startMotionLoop"
  >
> {
  /**
   * The motion being drawn.
   */
  motionReference: { readonly current: SkyfieldMotionState };
  /**
   * The link's camera pose.
   */
  target: Readonly<SkyfieldLinkCamera>;
}

/** The hook only runs effects, so returns nothing. */
export type UseSkyfieldCameraFollowResult = Record<string, never>;

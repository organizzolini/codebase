import type {
  SkyfieldLinkCamera,
  SkyfieldMotionState,
} from "../../use-skyfield-camera.types";

// 🏷️ Types

/**
 * What the camera follows.
 */
export interface SkyfieldFollowParameters {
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

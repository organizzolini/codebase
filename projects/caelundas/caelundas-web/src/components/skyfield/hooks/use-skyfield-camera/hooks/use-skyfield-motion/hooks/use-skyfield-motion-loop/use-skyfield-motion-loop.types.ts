import type { UseSkyfieldPlaybackResult } from "../../../../../../components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback.types";
import type { UseSkyfieldProjectionResult } from "../../../../../../components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/use-skyfield-projection.types";
import type { UseSkyfieldGeometryResult } from "../../../../../use-skyfield-overrides/hooks/use-skyfield-geometry/use-skyfield-geometry.types";
import type { UseSkyfieldStoreResult } from "../../../../../use-skyfield-store/use-skyfield-store.types";
import type { UseSkyfieldFramingResult } from "../../../../../use-skyfield-target/hooks/use-skyfield-framing/use-skyfield-framing.types";
import type { SkyfieldMotionState } from "../../../../use-skyfield-camera.types";
import type { UseSkyfieldEasingResult } from "../use-skyfield-easing/use-skyfield-easing.types";
import type { UseSkyfieldMotionTargetsResult } from "../use-skyfield-motion-targets/use-skyfield-motion-targets.types";

// 🏷️ Types

/**
 * What a frame is eased, framed and published with.
 */
export type LoopTools = Pick<
  UseSkyfieldFramingResult,
  "frameSkyfieldTarget" | "framingTools"
> &
  Pick<UseSkyfieldGeometryResult, "clampNumber"> &
  Pick<
    UseSkyfieldMotionTargetsResult,
    "followedTarget" | "sampleAndApplyPlaybackFrame"
  > &
  Pick<
    UseSkyfieldPlaybackResult,
    | "getSkyfieldPlayback"
    | "getSkyfieldPlaybackBracket"
    | "getSkyfieldPlaybackClockMs"
  > &
  Pick<
    UseSkyfieldProjectionResult,
    | "blendFrames"
    | "computeBackdropView"
    | "computePolarView"
    | "computeTuningView"
    | "createPlaneFrame"
    | "projectSkyPoint"
    | "unprojectScreenPoint"
  > &
  Pick<
    UseSkyfieldStoreResult,
    | "findSkyfieldStar"
    | "getSkyfieldDetails"
    | "publishSkyfieldCameraPose"
    | "publishSkyfieldDrawing"
  > &
  UseSkyfieldEasingResult;

/**
 * What useSkyfieldMotionLoop returns.
 */
export interface UseSkyfieldMotionLoopResult {
  /**
   * Draws each playback frame whole.
   */
  createPlaybackListener: (
    motion: SkyfieldMotionState,
  ) => (elapsedSeconds?: number) => void;
  /**
   * Publishes one frame for the canvas.
   */
  renderMotionFrame: (
    motion: SkyfieldMotionState,
    fromPlayback?: boolean,
  ) => void;
  /**
   * Runs the one animation loop.
   */
  startMotionLoop: (motion: SkyfieldMotionState) => void;
}

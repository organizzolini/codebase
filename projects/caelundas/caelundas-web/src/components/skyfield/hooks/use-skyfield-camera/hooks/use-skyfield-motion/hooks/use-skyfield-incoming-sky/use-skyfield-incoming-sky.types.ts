import type { UseSkyfieldPlaybackResult } from "../../../../../../components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback.types";
import type { UseSkyfieldStoreResult } from "../../../../../use-skyfield-store/use-skyfield-store.types";
import type { SkyfieldCommitted } from "../../../../../use-skyfield/use-skyfield.types";
import type {
  SkyfieldCameraState,
  SkyfieldMotionState,
} from "../../../../use-skyfield-camera.types";
import type { UseSkyfieldEasingResult } from "../use-skyfield-easing/use-skyfield-easing.types";
import type { UseSkyfieldMotionTargetsResult } from "../use-skyfield-motion-targets/use-skyfield-motion-targets.types";

// 🏷️ Types

/**
 * What an incoming sky is taken with.
 */
export type IncomingTools = Omit<
  UseSkyfieldMotionTargetsResult,
  "sampleAndApplyPlaybackFrame"
> &
  Pick<UseSkyfieldEasingResult, "prefersReducedMotion" | "shortestAngleDelta"> &
  Pick<UseSkyfieldPlaybackResult, "getSkyfieldPlayback"> &
  Pick<UseSkyfieldStoreResult, "getSkyfieldDrawing">;

/**
 * What useSkyfieldIncomingSky returns.
 */
export interface UseSkyfieldIncomingSkyResult {
  /**
   * Starts a glide between layouts.
   */
  beginTransition: (
    motion: SkyfieldMotionState,
    sky: SkyfieldCommitted | undefined,
  ) => void;
  /**
   * Takes a sky's targets.
   */
  syncIncomingSky: (
    sky: SkyfieldCommitted | undefined,
    motion: SkyfieldMotionState,
    target: Readonly<SkyfieldCameraState>,
  ) => boolean;
}

import type { UseSkyfieldPlaybackResult } from "../../../../components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback.types";
import type { UseSkyfieldStoreResult } from "../../../use-skyfield-store/use-skyfield-store.types";
import type {
  SkyfieldCommitted,
  SkyfieldOptions,
} from "../../../use-skyfield/use-skyfield.types";
import type {
  SkyfieldLinkCamera,
  SkyfieldMotionState,
} from "../../use-skyfield-camera.types";
import type { UseSkyfieldEasingResult } from "../use-skyfield-motion/hooks/use-skyfield-easing/use-skyfield-easing.types";
import type { UseSkyfieldMotionTargetsResult } from "../use-skyfield-motion/hooks/use-skyfield-motion-targets/use-skyfield-motion-targets.types";

// 🏷️ Types

/**
 * What a glide is started with.
 */
export type GlideReads = Pick<UseSkyfieldEasingResult, "prefersReducedMotion"> &
  Pick<UseSkyfieldStoreResult, "getSkyfieldDrawing">;

/**
 * What an incoming sky is taken with.
 */
export type IncomingReads = Omit<
  UseSkyfieldMotionTargetsResult,
  "sampleAndApplyPlaybackFrame"
> &
  Pick<UseSkyfieldEasingResult, "prefersReducedMotion"> &
  Pick<UseSkyfieldPlaybackResult, "getSkyfieldPlayback">;

/**
 * What the hook gives.
 */
export interface UseSkyfieldIncomingResult {
  /**
   * Glides to another map, before its options are taken on.
   */
  receiveMap: (
    motion: SkyfieldMotionState,
    options: Readonly<SkyfieldOptions>,
    target: Readonly<SkyfieldLinkCamera>,
  ) => void;
  /**
   * Takes on a sky, gliding to a new view; says whether to animate.
   */
  receiveSky: (
    motion: SkyfieldMotionState,
    sky: SkyfieldCommitted | undefined,
    target: Readonly<SkyfieldLinkCamera>,
  ) => boolean;
}

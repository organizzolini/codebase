import type { UseSkyfieldPlaybackResult } from "../../../../../../components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback.types";
import type { SkyPoint } from "../../../../../../components/skyfield-canvas/hooks/use-skyfield-view/use-skyfield-view.types";
import type { SkyfieldTarget } from "../../../../../use-skyfield-target/use-skyfield-target.types";
import type { SkyfieldBodyDetail } from "../../../../../use-skyfield/skyfield.types";
import type { SkyfieldMotionState } from "../../../../use-skyfield-camera.types";

// 🏷️ Types

/**
 * What playback's clock is read with.
 */
export type SampleTools = Pick<
  UseSkyfieldPlaybackResult,
  "getSkyfieldPlaybackBracket" | "getSkyfieldPlaybackClockMs"
>;

/**
 * What useSkyfieldMotionTargets returns.
 */
export interface UseSkyfieldMotionTargetsResult {
  /**
   * The followed target, if not let go.
   */
  followedTarget: (
    motion: Readonly<SkyfieldMotionState>,
  ) => SkyfieldTarget | undefined;
  /**
   * Where each body stands, by slug.
   */
  readBodyTargets: (
    bodies: readonly SkyfieldBodyDetail[],
  ) => Map<string, SkyPoint>;
  /**
   * Clears animation state.
   */
  resetMotionState: (motion: SkyfieldMotionState) => void;
  /**
   * Applies the clock's body positions.
   */
  sampleAndApplyPlaybackFrame: (
    tools: Readonly<SampleTools>,
    motion: SkyfieldMotionState,
  ) => boolean;
  /**
   * Whether the dome keeps its orientation.
   */
  shouldLockSidereal: (
    motion: Readonly<SkyfieldMotionState>,
    playback: Readonly<{
      currentTimeMs: number;
      playing: boolean;
      rangeStartMs: number;
    }>,
  ) => boolean;
}

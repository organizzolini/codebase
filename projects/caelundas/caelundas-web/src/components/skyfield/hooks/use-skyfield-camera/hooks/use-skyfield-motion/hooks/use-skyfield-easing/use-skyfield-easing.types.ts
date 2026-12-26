import type { UseSkyfieldProjectionResult } from "../../../../../../components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/use-skyfield-projection.types";
import type { SkyfieldMotionState } from "../../../../use-skyfield-camera.types";

// 🏷️ Types

/**
 * The projection bodies are eased with.
 */
export type EasingTools = Pick<
  UseSkyfieldProjectionResult,
  | "computeBackdropView"
  | "createPlaneFrame"
  | "projectSkyPoint"
  | "unprojectScreenPoint"
>;

/**
 * What useSkyfieldEasing returns.
 */
export interface UseSkyfieldEasingResult {
  /**
   * Moves a glide on to this moment.
   */
  advanceTransition: (motion: SkyfieldMotionState, now: number) => void;
  /**
   * Turns the backdrop about the pole.
   */
  driftSidereal: (
    computeBackdropView: UseSkyfieldProjectionResult["computeBackdropView"],
    motion: SkyfieldMotionState,
    seconds: number,
  ) => boolean;
  /**
   * Eases the camera and sky one step.
   */
  easeMotion: (
    tools: Readonly<EasingTools>,
    motion: SkyfieldMotionState,
    seconds: number,
  ) => boolean;
  /**
   * Whether reduced motion is preferred.
   */
  prefersReducedMotion: () => boolean;
  /**
   * The signed angle between two angles.
   */
  shortestAngleDelta: (from: number, to: number) => number;
}

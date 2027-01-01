import type { SkyfieldTransition } from "../../../../../../../../hooks/use-skyfield-camera/use-skyfield-camera.types";
import type {
  ScreenPoint,
  SkyfieldFrame,
} from "../../../../use-skyfield-view.types";
import type {
  SkyfieldSeamCut,
  UseSkyfieldProjectionResult,
} from "../../use-skyfield-projection.types";

// 🏷️ Types

/**
 * What draws on one map, or part way between several.
 */
export type BlendedMap = Pick<
  UseSkyfieldProjectionResult,
  "computeMapEdge" | "cutAtSeam" | "projectCoordinates" | "projectCurve"
>;

/**
 * Where one map of a glide draws some coordinates.
 */
export interface MapLayer {
  frame: SkyfieldFrame;
  places: Float64Array;
  weight: number;
}

/**
 * What draws on a single map.
 */
export type SingleMap = Pick<
  UseSkyfieldProjectionResult,
  "computeMapEdge" | "projectCoordinates"
> &
  Readonly<{
    crossesSeam: (
      frame: SkyfieldFrame,
      from: ScreenPoint,
      to: ScreenPoint,
    ) => boolean;
    cutAtSeam: (
      frame: SkyfieldFrame,
      from: ScreenPoint,
      to: ScreenPoint,
    ) => SkyfieldSeamCut | undefined;
  }>;

/**
 * What useSkyfieldBlend returns.
 */
export interface UseSkyfieldBlendResult {
  /**
   * The view part way through a glide.
   */
  blendFrames: (
    transition: SkyfieldTransition | undefined,
    to: SkyfieldFrame,
  ) => SkyfieldFrame;
  /**
   * Draws between maps with what draws on one.
   */
  blendMap: (map: SingleMap) => BlendedMap;
}

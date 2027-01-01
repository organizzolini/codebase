import type { SkyfieldTransition } from "../../../../../../hooks/use-skyfield-camera/use-skyfield-camera.types";
import type { SkyfieldCameraPose } from "../../../../../../hooks/use-skyfield/skyfield.types";
import type {
  ScreenPoint,
  SkyfieldFrame,
  SkyfieldMapEdge,
  SkyPoint,
  Viewport,
} from "../../use-skyfield-view.types";

// 🏷️ Types

/**
 * What a backdrop is worked out from.
 */
export type BackdropSettings = Readonly<{
  verticalFieldOfViewDegrees: number;
}> &
  SkyfieldMapSettings;

/**
 * What cylindrical and ellipse maps each do their own way.
 */
export type FlatMap = Pick<
  UseSkyfieldProjectionResult,
  "computeMapEdge" | "projectCoordinates" | "unprojectScreenPoint"
>;

/**
 * What turns and shapes a map.
 */
export type SkyfieldMapSettings = Pick<
  SkyfieldFrame,
  "pole" | "projection" | "standardParallelDegrees"
> &
  Readonly<{ siderealDegrees: number }>;

/**
 * Where a line leaves a map's side and comes back in.
 */
export interface SkyfieldSeamCut {
  enter: ScreenPoint;
  leave: ScreenPoint;
  /**
   * The part of the line before it, from 0 to 1.
   */
  part: number;
}

/**
 * What useSkyfieldProjection returns.
 */
export interface UseSkyfieldProjectionResult {
  /**
   * The view part way through a glide.
   */
  blendFrames: (
    transition: SkyfieldTransition | undefined,
    to: SkyfieldFrame,
  ) => SkyfieldFrame;
  /**
   * A plane centered on sky points, as far as its map turns.
   */
  centerPlaneFrame: (
    plane: SkyfieldFrame,
    points: readonly SkyPoint[],
  ) => SkyfieldFrame;
  /**
   * The backdrop's view, along the ecliptic.
   */
  computeBackdropView: (
    settings: BackdropSettings,
    viewport: Viewport,
  ) => SkyfieldFrame;
  /**
   * The camera's view.
   */
  computeCameraView: (
    camera: Readonly<SkyfieldCameraPose>,
    viewport: Viewport,
    settings: SkyfieldMapSettings,
  ) => SkyfieldFrame;
  /**
   * A sky point's ecliptic longitude in degrees.
   */
  computeEclipticLongitude: (point: SkyPoint) => number;
  /**
   * Where a map ends about its origin.
   */
  computeMapEdge: (frame: SkyfieldFrame) => SkyfieldMapEdge;
  /**
   * The backdrop zoomed out to its ring.
   */
  computeTuningView: (
    backdrop: SkyfieldFrame,
    background: string,
  ) => { background: string; frame: SkyfieldFrame };
  /**
   * The plane targets are framed on.
   */
  createPlaneFrame: (
    viewport: Viewport,
    map?: Readonly<
      Partial<
        Pick<SkyfieldFrame, "pole" | "projection" | "standardParallelDegrees">
      >
    >,
  ) => SkyfieldFrame;
  /**
   * Where a line that would cross the whole map is cut instead.
   */
  cutAtSeam: (
    frame: SkyfieldFrame,
    from: SkyPoint,
    to: SkyPoint,
  ) => SkyfieldSeamCut | undefined;
  /**
   * Whether a place's reach meets the canvas.
   */
  isOnCanvas: (
    viewport: Viewport,
    point: ScreenPoint,
    reach: number,
  ) => boolean;
  /**
   * Pixels a backdrop drifts as the sky turns a radian.
   */
  measurePixelsPerRadian: (frame: SkyfieldFrame) => number;
  /**
   * Screen places of hour and degree pairs.
   */
  projectCoordinates: (
    frame: SkyfieldFrame,
    coordinates: Float64Array,
  ) => Float64Array;
  /**
   * Screen lines through hour and degree pairs, split where the map is.
   */
  projectCurve: (
    frame: SkyfieldFrame,
    coordinates: Float64Array,
  ) => ScreenPoint[][];
  /**
   * Where a sky point is drawn.
   */
  projectSkyPoint: (
    frame: SkyfieldFrame,
    point: SkyPoint,
  ) => ScreenPoint | undefined;
  /**
   * The sky point drawn at a place.
   */
  unprojectScreenPoint: (
    frame: SkyfieldFrame,
    point: ScreenPoint,
  ) => SkyPoint | undefined;
}

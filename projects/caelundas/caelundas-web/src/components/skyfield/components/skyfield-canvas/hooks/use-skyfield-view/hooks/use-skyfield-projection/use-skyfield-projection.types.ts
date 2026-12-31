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
  /** The ecliptic's, in the window's middle. */
  declinationDegrees: number;
  /** How far the window reaches from there, up and down. */
  reachDegrees: number;
}> &
  SkyfieldMapSettings;

/**
 * What cylindrical and ellipse maps each do their own way.
 */
export type FlatMap = Pick<
  UseSkyfieldProjectionResult,
  | "computeMapEdge"
  | "crossesSeam"
  | "measurePixelsPerRadian"
  | "projectCoordinates"
  | "unprojectScreenPoint"
> &
  Readonly<{
    computeBackdropView: (
      settings: BackdropSettings,
      viewport: Viewport,
    ) => SkyfieldFrame;
  }>;

/**
 * What turns and shapes a map.
 */
export type SkyfieldMapSettings = Pick<
  SkyfieldFrame,
  "pole" | "projection" | "standardParallelDegrees"
> &
  Readonly<{ siderealDegrees: number }>;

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
   * A plane turned to a sky point; a polar one stays about its pole.
   */
  centerPlaneFrame: (plane: SkyfieldFrame, point: SkyPoint) => SkyfieldFrame;
  /**
   * The backdrop's view, along the ecliptic.
   */
  computeBackdropView: (
    settings: Readonly<{
      verticalFieldOfViewDegrees: number;
    }> &
      SkyfieldMapSettings,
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
   * Whether a line would cross the whole map from one side edge to the other.
   */
  crossesSeam: (
    frame: SkyfieldFrame,
    from: ScreenPoint,
    to: ScreenPoint,
  ) => boolean;
  /**
   * Whether a place's reach meets the canvas.
   */
  isOnCanvas: (
    viewport: Viewport,
    point: ScreenPoint,
    reach: number,
  ) => boolean;
  /**
   * Pixels the window's middle drifts as the sky turns a radian, 0 on an ellipse, which stands still.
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

import type { SkyfieldTransition } from "../../../../../../hooks/use-skyfield-camera/use-skyfield-camera.types";
import type {
  SkyfieldCameraPose,
  SkyfieldPole,
  SkyfieldProjectionName,
} from "../../../../../../hooks/use-skyfield/skyfield.types";
import type {
  ScreenPoint,
  SkyfieldFrame,
  SkyfieldMapEdge,
  SkyPoint,
  Viewport,
} from "../../use-skyfield-view.types";

// 🏷️ Types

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
   * A plane with a sky point in its middle; a polar one stays about its pole.
   */
  centerPlaneFrame: (plane: SkyfieldFrame, point: SkyPoint) => SkyfieldFrame;
  /**
   * The backdrop's view.
   */
  computeBackdropView: (
    settings: Readonly<{
      bottomAltitudeDegrees: number;
      latitudeDegrees: number;
      pole: SkyfieldPole;
      projection: SkyfieldProjectionName;
      siderealDegrees: number;
      standardParallelDegrees: number;
      verticalFieldOfViewDegrees: number;
    }>,
    viewport: Viewport,
  ) => SkyfieldFrame;
  /**
   * The camera's view.
   */
  computeCameraView: (
    camera: Readonly<SkyfieldCameraPose>,
    viewport: Viewport,
    settings: Readonly<{
      pole: SkyfieldPole;
      projection: SkyfieldProjectionName;
      siderealDegrees: number;
      standardParallelDegrees: number;
    }>,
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
   * Pixels the window's middle moves as the sky turns a radian.
   */
  measureTurn: (frame: SkyfieldFrame) => number;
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

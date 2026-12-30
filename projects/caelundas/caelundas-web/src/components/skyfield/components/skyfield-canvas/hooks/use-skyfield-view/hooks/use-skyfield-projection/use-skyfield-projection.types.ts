import type { SkyfieldTransition } from "../../../../../../hooks/use-skyfield-camera/use-skyfield-camera.types";
import type {
  SkyfieldPole,
  SkyfieldProjectionName,
} from "../../../../../../hooks/use-skyfield/skyfield.types";
import type {
  ScreenPoint,
  SkyfieldFrame,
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
   * The backdrop's view, pole above.
   */
  computeBackdropView: (
    settings: Readonly<{
      bottomAltitudeDegrees: number;
      latitudeDegrees: number;
      pole: SkyfieldPole;
      projection: SkyfieldProjectionName;
      siderealDegrees: number;
      verticalFieldOfViewDegrees: number;
    }>,
    viewport: Viewport,
  ) => SkyfieldFrame;
  /**
   * A sky point's ecliptic longitude in degrees.
   */
  computeEclipticLongitude: (point: SkyPoint) => number;
  /**
   * The camera's view.
   */
  computePolarView: (
    camera: Readonly<{
      altitudeDegrees: number;
      longitudeDegrees: number;
      zoom: number;
    }>,
    viewport: Viewport,
    settings: Readonly<{
      pole: SkyfieldPole;
      projection: SkyfieldProjectionName;
      siderealDegrees: number;
    }>,
  ) => SkyfieldFrame;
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
    map?: Readonly<Partial<Pick<SkyfieldFrame, "pole" | "projection">>>,
  ) => SkyfieldFrame;
  /**
   * Whether a place's reach meets the canvas.
   */
  isOnCanvas: (
    viewport: Viewport,
    point: ScreenPoint,
    reach: number,
  ) => boolean;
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

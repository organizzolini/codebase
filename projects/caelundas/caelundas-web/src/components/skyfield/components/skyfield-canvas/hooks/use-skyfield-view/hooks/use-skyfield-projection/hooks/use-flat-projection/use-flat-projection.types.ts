import type { SkyfieldCameraPose } from "../../../../../../../../hooks/use-skyfield/skyfield.types";
import type {
  ScreenPoint,
  SkyfieldFrame,
  SkyfieldMapEdge,
  SkyPoint,
  Viewport,
} from "../../../../use-skyfield-view.types";
import type { SkyfieldMapSettings } from "../../use-skyfield-projection.types";

// 🏷️ Types

/**
 * What a cylindrical backdrop is worked out from.
 */
export type CylindricalBackdropSettings = Readonly<{
  bottomAltitudeDegrees: number;
  verticalFieldOfViewDegrees: number;
}> &
  SkyfieldMapSettings;

/**
 * What useFlatProjection returns.
 */
export interface UseFlatProjectionResult {
  /**
   * A cylindrical backdrop's view, which fills the window.
   */
  computeCylindricalBackdrop: (
    settings: CylindricalBackdropSettings,
    viewport: Viewport,
  ) => SkyfieldFrame;
  /**
   * An ellipse backdrop's view, the whole map.
   */
  computeEllipseBackdrop: (
    settings: SkyfieldMapSettings,
    viewport: Viewport,
  ) => SkyfieldFrame;
  /**
   * Where the map ends about its middle.
   */
  computeEllipseEdge: (frame: SkyfieldFrame) => SkyfieldMapEdge;
  /**
   * The camera's view, whose altitude an ellipse ignores.
   */
  computeFlatView: (
    camera: Readonly<SkyfieldCameraPose>,
    viewport: Viewport,
    settings: SkyfieldMapSettings,
  ) => SkyfieldFrame;
  /**
   * Where the map ends about its middle.
   */
  computeRectangleEdge: (frame: SkyfieldFrame) => SkyfieldMapEdge;
  /**
   * Whether a line would cross the map from one edge to the other.
   */
  crossesEllipseSeam: (
    frame: SkyfieldFrame,
    from: ScreenPoint,
    to: ScreenPoint,
  ) => boolean;
  /**
   * Pixels a radian along the center line takes.
   */
  measureRadian: (frame: SkyfieldFrame) => number;
  /**
   * Screen places of hour and degree pairs.
   */
  projectOntoCylinder: (
    frame: SkyfieldFrame,
    coordinates: Float64Array,
  ) => Float64Array;
  /**
   * Screen places of hour and degree pairs.
   */
  projectOntoEllipse: (
    frame: SkyfieldFrame,
    coordinates: Float64Array,
  ) => Float64Array;
  /**
   * The sky point drawn at a place.
   */
  unprojectFromCylinder: (
    frame: SkyfieldFrame,
    point: ScreenPoint,
  ) => SkyPoint | undefined;
  /**
   * The sky point drawn at a place.
   */
  unprojectFromEllipse: (
    frame: SkyfieldFrame,
    point: ScreenPoint,
  ) => SkyPoint | undefined;
}

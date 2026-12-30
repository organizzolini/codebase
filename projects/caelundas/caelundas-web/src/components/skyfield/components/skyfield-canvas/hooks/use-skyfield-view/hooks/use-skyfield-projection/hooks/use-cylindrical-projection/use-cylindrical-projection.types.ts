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
 * What useCylindricalProjection returns.
 */
export interface UseCylindricalProjectionResult {
  /**
   * The backdrop's view, which fills the window.
   */
  computeCylindricalBackdrop: (
    settings: CylindricalBackdropSettings,
    viewport: Viewport,
  ) => SkyfieldFrame;
  /**
   * The camera's view.
   */
  computeCylindricalView: (
    camera: Readonly<SkyfieldCameraPose>,
    viewport: Viewport,
    settings: SkyfieldMapSettings,
  ) => SkyfieldFrame;
  /**
   * Where the map ends about its middle.
   */
  computeRectangle: (frame: SkyfieldFrame) => SkyfieldMapEdge;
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
   * The sky point drawn at a place.
   */
  unprojectFromCylinder: (
    frame: SkyfieldFrame,
    point: ScreenPoint,
  ) => SkyPoint | undefined;
}

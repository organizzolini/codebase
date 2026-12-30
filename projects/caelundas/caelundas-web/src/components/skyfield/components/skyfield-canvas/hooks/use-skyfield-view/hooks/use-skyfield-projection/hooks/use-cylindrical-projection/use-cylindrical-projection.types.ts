import type { SkyfieldCameraPose } from "../../../../../../../../hooks/use-skyfield/skyfield.types";
import type {
  ScreenPoint,
  SkyfieldFrame,
  SkyfieldMapEdge,
  SkyPoint,
  Viewport,
} from "../../../../use-skyfield-view.types";

// 🏷️ Types

/**
 * What a cylindrical backdrop is worked out from.
 */
export type CylindricalBackdropSettings = CylindricalSettings &
  Readonly<{
    bottomAltitudeDegrees: number;
    verticalFieldOfViewDegrees: number;
  }>;

/**
 * What turns and shapes a cylindrical map.
 */
export type CylindricalSettings = Pick<
  SkyfieldFrame,
  "pole" | "projection" | "standardParallelDegrees"
> &
  Readonly<{ siderealDegrees: number }>;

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
    settings: CylindricalSettings,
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

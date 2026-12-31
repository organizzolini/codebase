import type { SkyfieldCameraPose } from "../../../../../../../../hooks/use-skyfield/skyfield.types";
import type {
  ScreenPoint,
  SkyfieldFrame,
  SkyfieldMapEdge,
  SkyPoint,
  Viewport,
} from "../../../../use-skyfield-view.types";
import type {
  SkyfieldMapSettings,
  SkyfieldSeamCut,
} from "../../use-skyfield-projection.types";

// 🏷️ Types

/**
 * What useFlatProjection returns.
 */
export interface UseFlatProjectionResult {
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
   * Whether a line would cross the map from edge to edge.
   */
  crossesSeam: (
    frame: SkyfieldFrame,
    from: ScreenPoint,
    to: ScreenPoint,
  ) => boolean;
  /**
   * Where such a line is cut instead.
   */
  cutAtSeam: (
    frame: SkyfieldFrame,
    from: ScreenPoint,
    to: ScreenPoint,
  ) => SkyfieldSeamCut | undefined;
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

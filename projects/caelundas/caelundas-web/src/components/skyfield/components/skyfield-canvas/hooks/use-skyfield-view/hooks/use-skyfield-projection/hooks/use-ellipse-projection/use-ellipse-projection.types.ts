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
 * What useEllipseProjection returns.
 */
export interface UseEllipseProjectionResult {
  /**
   * Where the map ends about its middle.
   */
  computeEllipse: (frame: SkyfieldFrame) => SkyfieldMapEdge;
  /**
   * The backdrop's view, the whole map.
   */
  computeEllipseBackdrop: (
    settings: SkyfieldMapSettings,
    viewport: Viewport,
  ) => SkyfieldFrame;
  /**
   * The camera's view.
   */
  computeEllipseView: (
    camera: Readonly<SkyfieldCameraPose>,
    viewport: Viewport,
    settings: SkyfieldMapSettings,
  ) => SkyfieldFrame;
  /**
   * Whether a line would cross the map from one edge to the other.
   */
  crossesEllipse: (
    frame: SkyfieldFrame,
    from: ScreenPoint,
    to: ScreenPoint,
  ) => boolean;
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
  unprojectFromEllipse: (
    frame: SkyfieldFrame,
    point: ScreenPoint,
  ) => SkyPoint | undefined;
}

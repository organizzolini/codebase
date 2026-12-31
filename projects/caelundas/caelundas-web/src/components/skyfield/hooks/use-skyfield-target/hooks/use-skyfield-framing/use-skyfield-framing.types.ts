import type { UseSkyfieldProjectionResult } from "../../../../components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/use-skyfield-projection.types";
import type { UseSkyfieldGeometryResult } from "../../../use-skyfield-overrides/hooks/use-skyfield-geometry/use-skyfield-geometry.types";
import type {
  SkyfieldBodyPoint,
  SkyfieldCameraPose,
} from "../../../use-skyfield/skyfield.types";
import type {
  SkyfieldFramingContext,
  SkyfieldLocateContext,
  SkyfieldTarget,
} from "../../use-skyfield-target.types";
import type { UseSkyfieldTargetLinksResult } from "../use-skyfield-target-links/use-skyfield-target-links.types";

// 🏷️ Types

/**
 * What a target is framed with.
 */
export type FramingProjection = Pick<
  UseSkyfieldGeometryResult,
  "clampNumber" | "eclipticToEquatorial"
> &
  Pick<
    UseSkyfieldProjectionResult,
    | "centerPlaneFrame"
    | "computeMapEdge"
    | "projectSkyPoint"
    | "unprojectScreenPoint"
  > &
  Pick<UseSkyfieldTargetLinksResult, "listTargetBodySlugs">;

/**
 * What useSkyfieldFraming returns.
 */
export interface UseSkyfieldFramingResult {
  /**
   * The pose centering a target on the sky.
   */
  frameSkyfieldTarget: (
    target: SkyfieldTarget,
    context: SkyfieldFramingContext,
  ) => SkyfieldCameraPose | undefined;
  /**
   * A target's points on the plane.
   */
  locateSkyfieldTarget: (
    target: SkyfieldTarget,
    context: SkyfieldLocateContext,
  ) => readonly SkyfieldBodyPoint[] | undefined;
}

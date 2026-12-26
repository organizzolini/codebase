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

// 🏷️ Types

/**
 * What a target is framed with.
 */
export type FramingTools = Pick<
  UseSkyfieldGeometryResult,
  "clampNumber" | "eclipticToEquatorial"
> &
  Pick<UseSkyfieldProjectionResult, "projectSkyPoint" | "unprojectScreenPoint">;

/**
 * What useSkyfieldFraming returns.
 */
export interface UseSkyfieldFramingResult {
  /**
   * The pose centering a target on the sky.
   */
  frameSkyfieldTarget: (
    tools: Readonly<FramingTools>,
    target: SkyfieldTarget,
    context: SkyfieldFramingContext,
  ) => SkyfieldCameraPose | undefined;
  /**
   * What a target is framed with.
   */
  framingTools: FramingTools;
  /**
   * The bodies a target is made of.
   */
  listTargetBodySlugs: (
    target: SkyfieldTarget | undefined,
  ) => readonly string[];
  /**
   * A target's points on the plane.
   */
  locateSkyfieldTarget: (
    tools: Readonly<FramingTools>,
    target: SkyfieldTarget,
    context: SkyfieldLocateContext,
  ) => readonly SkyfieldBodyPoint[] | undefined;
}

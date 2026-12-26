import type { UseSkyfieldGeometryResult } from "../../../use-skyfield-overrides/hooks/use-skyfield-geometry/use-skyfield-geometry.types";
import type { SkyfieldParameters } from "../../../use-skyfield-parameters/use-skyfield-parameters.types";
import type { SkyfieldCameraPose } from "../../../use-skyfield/skyfield.types";
import type { SkyfieldTarget } from "../../use-skyfield-target.types";

// 🏷️ Types

/**
 * What a pose is written as link keys with.
 */
export type PoseTools = Pick<
  UseSkyfieldGeometryResult,
  "roundAngle" | "wrapLongitude"
>;

/**
 * What useSkyfieldTargetLinks returns.
 */
export interface UseSkyfieldTargetLinksResult {
  /**
   * A target's `skyfield.focus` value.
   */
  formatSkyfieldTarget: (target: SkyfieldTarget) => string;
  /**
   * The link after a change.
   */
  mergeSkyfieldChange: (
    tools: Readonly<PoseTools>,
    change: Readonly<{
      next: Readonly<Partial<SkyfieldParameters>>;
      pose: Readonly<SkyfieldCameraPose> | undefined;
      previous: Readonly<Partial<SkyfieldParameters> & { layout?: unknown }>;
    }>,
  ) => Partial<SkyfieldParameters>;
  /**
   * A target's name alone.
   */
  nameSkyfieldTarget: (
    target: SkyfieldTarget,
    starName?: null | string,
  ) => string;
  /**
   * The change into or out of Skyfield.
   */
  toLayoutViewSearch: (
    from: unknown,
    to: unknown,
  ) => Partial<SkyfieldParameters>;
  /**
   * A camera pose as link keys.
   */
  toPoseSearch: (
    tools: Readonly<PoseTools>,
    pose: Readonly<SkyfieldCameraPose>,
  ) => Partial<SkyfieldParameters>;
  /**
   * A target as link keys, or none.
   */
  toTargetSearch: (
    target: SkyfieldTarget | undefined,
  ) => Partial<SkyfieldParameters>;
}

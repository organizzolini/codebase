import type { SkyfieldParameters } from "../../../use-skyfield-parameters/use-skyfield-parameters.types";
import type { SkyfieldProjectionName } from "../../../use-skyfield/skyfield.types";
import type { SkyfieldTarget } from "../../use-skyfield-target.types";

// 🏷️ Types

/**
 * What useSkyfieldTargetLinks returns.
 */
export interface UseSkyfieldTargetLinksResult {
  /**
   * A target's `skyfield.focus` value.
   */
  formatSkyfieldTarget: (target: SkyfieldTarget) => string;
  /**
   * The bodies a target is made of.
   */
  listTargetBodySlugs: (
    target: SkyfieldTarget | undefined,
  ) => readonly string[];
  /**
   * The link after a change.
   */
  mergeSkyfieldChange: (
    change: Readonly<{
      next: Readonly<Partial<SkyfieldParameters>>;
      previous: Readonly<Partial<SkyfieldParameters> & { layout?: unknown }>;
      /** The keys of the view a pan releases to. */
      released: Readonly<Partial<SkyfieldParameters>> | undefined;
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
   * The change to another projection, from the link's own.
   */
  toProjectionSearch: (
    from: SkyfieldProjectionName | undefined,
    to: SkyfieldProjectionName,
  ) => Partial<SkyfieldParameters>;
  /**
   * A target as link keys, or none.
   */
  toTargetSearch: (
    target: SkyfieldTarget | undefined,
  ) => Partial<SkyfieldParameters>;
}

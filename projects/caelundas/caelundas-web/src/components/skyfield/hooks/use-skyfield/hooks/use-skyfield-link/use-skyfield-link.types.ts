import type { SkyfieldOptions } from "../../use-skyfield.types";

// 🏷️ Types

/**
 * What useSkyfieldLink returns.
 */
export interface UseSkyfieldLinkResult {
  /**
   * How the link draws the sky.
   */
  options: SkyfieldOptions;
}

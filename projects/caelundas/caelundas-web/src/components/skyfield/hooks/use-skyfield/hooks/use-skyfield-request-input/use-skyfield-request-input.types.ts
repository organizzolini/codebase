import type { SkyfieldInput } from "../../../../../../graphql/generated/operations";
import type { SkyfieldAlmanacSnapshot } from "../../skyfield.types";
import type { SkyfieldOptions } from "../../use-skyfield.types";

// 🏷️ Types

/**
 * What the request is built from.
 */
export interface SkyfieldRequestInputParameters {
  /**
   * Playback's clock.
   */
  currentTimeMs: number;
  /**
   * Whether a sky has arrived.
   */
  hasSky: boolean;
  /**
   * Whether no sky is drawn.
   */
  hidden: boolean;
  /**
   * How the link draws the sky.
   */
  options: Readonly<SkyfieldOptions>;
}

/**
 * What useSkyfieldRequestInput returns.
 */
export interface UseSkyfieldRequestInputResult {
  /**
   * The overlays to publish.
   */
  almanac: SkyfieldAlmanacSnapshot | undefined;
  /**
   * What to ask the API for.
   */
  baseInput: SkyfieldInput | undefined;
  /**
   * The timestamp the sky is for.
   */
  resolveSkyfieldTimeMs: (
    skyDate: string | undefined,
    playbackTimeMs?: number,
  ) => number;
}

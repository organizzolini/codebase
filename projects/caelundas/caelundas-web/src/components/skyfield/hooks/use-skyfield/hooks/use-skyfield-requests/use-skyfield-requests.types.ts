import type { SkyfieldInput } from "../../../../../../graphql/generated/operations";
import type {
  SkyfieldAlmanacSnapshot,
  SkyfieldPlaybackState,
} from "../../skyfield.types";
import type { SkyfieldCommitted } from "../../use-skyfield.types";

// 🏷️ Types

/**
 * What is published and fetched.
 */
export interface SkyfieldRequestsParameters {
  /**
   * The overlays to publish.
   */
  almanac: SkyfieldAlmanacSnapshot | undefined;
  /**
   * What to ask the API for.
   */
  baseInput: SkyfieldInput | undefined;
  /**
   * Takes the sky that arrives.
   */
  commitSky: (sky: SkyfieldCommitted) => void;
  /**
   * Whether the Skyfield layout is open.
   */
  interactive: boolean;
  /**
   * Range playback's state.
   */
  playback: Readonly<SkyfieldPlaybackState>;
}

/** The hook only runs effects, so returns nothing. */
export type UseSkyfieldRequestsResult = Record<string, never>;

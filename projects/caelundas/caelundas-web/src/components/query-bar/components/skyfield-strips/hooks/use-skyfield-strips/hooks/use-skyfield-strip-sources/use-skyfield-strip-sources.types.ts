import type {
  SkyfieldAlmanacSnapshot,
  SkyfieldDetailsSnapshot,
  SkyfieldPlaybackState,
} from "../../../../../../../skyfield/hooks/use-skyfield/skyfield.types";
import type { FocusMenuTools } from "../use-skyfield-focus/use-skyfield-focus.types";

// 🏷️ Types

/**
 * What useSkyfieldStripSources returns.
 */
export interface UseSkyfieldStripSourcesResult {
  /**
   * The loaded almanac.
   */
  almanac: Readonly<SkyfieldAlmanacSnapshot>;
  /**
   * The loaded details.
   */
  loaded: Readonly<SkyfieldDetailsSnapshot>;
  /**
   * Range playback's state.
   */
  playback: SkyfieldPlaybackState;
  /**
   * How targets are named and read.
   */
  tools: FocusMenuTools;
}

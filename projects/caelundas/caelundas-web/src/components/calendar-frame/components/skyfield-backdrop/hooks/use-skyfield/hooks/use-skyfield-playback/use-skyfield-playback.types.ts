import type { SkyfieldPlaybackState } from "../../skyfield.types";
import type { SkyfieldRequestState } from "../../use-skyfield.types";
import type { RefObject as ReferenceObject } from "react";

// 🏷️ Types

/**
 * Shared Skyfield playback state and mount-scoped request queue reference.
 */
export interface UseSkyfieldPlaybackResult {
  /** Active playback clock and buffered keyframe state. */
  playback: SkyfieldPlaybackState;
  /** Mutable request queue state cleared on unmount. */
  requestState: ReferenceObject<SkyfieldRequestState>;
}

import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";
import type { UseSkyfieldGeometryResult } from "../../../../../../hooks/use-skyfield-overrides/hooks/use-skyfield-geometry/use-skyfield-geometry.types";
import type { UseSkyfieldStoreResult } from "../../../../../../hooks/use-skyfield-store/use-skyfield-store.types";
import type {
  SkyfieldPlaybackKeyframe,
  SkyfieldPlaybackSpeed,
  SkyfieldPlaybackState,
} from "../../../../../../hooks/use-skyfield/skyfield.types";

// 🏷️ Types

/**
 * What playback reaches the sky's details with.
 */
export type PlaybackTools = Pick<UseSkyfieldGeometryResult, "clampNumber"> &
  Pick<UseSkyfieldStoreResult, "getSkyfieldDetails" | "publishSkyfieldDetails">;

/**
 * What useSkyfieldPlayback returns.
 */
export interface UseSkyfieldPlaybackResult {
  /**
   * Moves the clock on within the buffer.
   */
  advanceSkyfieldPlayback: (
    tools: Readonly<PlaybackTools>,
    elapsedSeconds: number,
  ) => void;
  /**
   * Drops the buffered keyframes.
   */
  clearSkyfieldPlaybackKeyframes: () => void;
  /**
   * The empty state for server rendering.
   */
  getEmptySkyfieldPlayback: () => SkyfieldPlaybackState;
  /**
   * The keyframe interval for a speed.
   */
  getPlaybackKeyframeStepMs: (speed: SkyfieldPlaybackSpeed) => number;
  /**
   * The current playback state.
   */
  getSkyfieldPlayback: () => SkyfieldPlaybackState;
  /**
   * The keyframes around a timestamp.
   */
  getSkyfieldPlaybackBracket: (
    timeMs: number,
  ) =>
    | undefined
    | { after: SkyfieldPlaybackKeyframe; before: SkyfieldPlaybackKeyframe };
  /**
   * The current playback timestamp.
   */
  getSkyfieldPlaybackClockMs: () => number;
  /**
   * Whether an event is active then.
   */
  isEventActiveAt: (
    event: Readonly<CalendarEventRecord>,
    activeMs: number,
  ) => boolean;
  /**
   * What the controls read and publish with.
   */
  playbackTools: PlaybackTools;
  /**
   * Has listeners draw without waiting.
   */
  releaseSkyfieldPlaybackFrames: () => void;
  /**
   * Returns to the range start, paused.
   */
  resetSkyfieldPlayback: (tools: Readonly<PlaybackTools>) => void;
  /**
   * Sets the range and resets.
   */
  setSkyfieldPlaybackRange: (rangeStartMs: number, rangeEndMs: number) => void;
  /**
   * Sets the playback speed.
   */
  setSkyfieldPlaybackSpeed: (speed: SkyfieldPlaybackSpeed) => void;
  /**
   * Inserts a keyframe in time order.
   */
  storeSkyfieldPlaybackKeyframe: (frame: SkyfieldPlaybackKeyframe) => void;
  /**
   * Subscribes to playback state.
   */
  subscribeSkyfieldPlayback: (listener: () => void) => () => void;
  /**
   * Subscribes to animation frames.
   */
  subscribeSkyfieldPlaybackFrame: (
    listener: (elapsedSeconds?: number) => void,
  ) => () => void;
  /**
   * Plays or pauses.
   */
  toggleSkyfieldPlayback: (tools: Readonly<PlaybackTools>) => void;
  /**
   * Turns looping on or off.
   */
  toggleSkyfieldPlaybackLoop: () => void;
}

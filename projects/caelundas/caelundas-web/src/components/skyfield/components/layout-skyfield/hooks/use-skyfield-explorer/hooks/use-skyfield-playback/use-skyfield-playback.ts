import { useMemo } from "react";
import { flushSync } from "react-dom";

import { useSkyfieldGeometry } from "../../../../../../hooks/use-skyfield-overrides/hooks/use-skyfield-geometry/use-skyfield-geometry";
import { useSkyfieldStore } from "../../../../../../hooks/use-skyfield-store/use-skyfield-store";
import {
  EMPTY_SKYFIELD_PLAYBACK,
  SKYFIELD_DETAILS_STORE,
  SKYFIELD_SPEED_MINUTES_PER_SECOND,
  UI_SYNC_INTERVAL_MILLISECONDS,
  ZODIAC_SIGNS,
} from "../../../../../../hooks/use-skyfield/skyfield.constants";

import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";
import type {
  SkyfieldBodyDetail,
  SkyfieldPlaybackKeyframe,
  SkyfieldPlaybackSpeed,
  SkyfieldPlaybackState,
} from "../../../../../../hooks/use-skyfield/skyfield.types";
import type {
  DetailsSync,
  UseSkyfieldPlaybackResult,
} from "./use-skyfield-playback.types";

// 🧩 Hook

/**
 * Holds range playback's clock, keyframes, controls and subscriptions.
 */
export function useSkyfieldPlayback(): UseSkyfieldPlaybackResult {
  // 🪝 Hooks
  const { clampNumber } = useSkyfieldGeometry();
  const { getSkyfieldDetails, publishSkyfieldDetails } = useSkyfieldStore();

  // 🏗 Setup
  // Inline closures: a factory call here would pass the call depth limit.
  const clockControls = useMemo(() => {
    const sync = {
      clampNumber,
      getSkyfieldDetails,
      publishSkyfieldDetails,
    };

    return {
      advanceSkyfieldPlayback: (elapsedSeconds: number): void => {
        advancePlayback(sync, elapsedSeconds);
      },
      resetSkyfieldPlayback: (): void => {
        resetPlayback(sync);
      },
      toggleSkyfieldPlayback: (): void => {
        togglePlayback(sync);
      },
    };
  }, [clampNumber, getSkyfieldDetails, publishSkyfieldDetails]);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    ...clockControls,
    clearSkyfieldPlaybackKeyframes,
    getEmptySkyfieldPlayback,
    getPlaybackKeyframeStepMs,
    getSkyfieldPlayback,
    getSkyfieldPlaybackBracket,
    getSkyfieldPlaybackClockMs,
    isEventActiveAt,
    releaseSkyfieldPlaybackFrames,
    setSkyfieldPlaybackRange,
    setSkyfieldPlaybackSpeed,
    storeSkyfieldPlaybackKeyframe,
    subscribeSkyfieldPlayback,
    subscribeSkyfieldPlaybackFrame,
    toggleSkyfieldPlaybackLoop,
  };
}

// 🔏 Private Functions

/** Advances Skyfield playback by `elapsedSeconds` at constant speed, clamping to contiguous buffered keyframes. */
function advancePlayback(
  sync: Readonly<DetailsSync>,
  elapsedSeconds: number,
): void {
  const state = SKYFIELD_DETAILS_STORE.playback;

  if (!state.playing || state.rangeEndMs <= state.rangeStartMs) {
    return;
  }

  const clockMs = SKYFIELD_DETAILS_STORE.playbackClockMs;
  const stepMs = getPlaybackKeyframeStepMs(state.speed);
  const ceiling = readBufferedCeiling(clockMs, state.rangeEndMs, stepMs);

  if (ceiling <= clockMs && clockMs < state.rangeEndMs) {
    // Stalled, so what waited for a frame is drawn now.
    releaseSkyfieldPlaybackFrames();

    return;
  }

  const speed = SKYFIELD_SPEED_MINUTES_PER_SECOND[state.speed];
  const nextMs = Math.min(ceiling, clockMs + elapsedSeconds * speed * 60_000);

  if (nextMs >= state.rangeEndMs) {
    finishPlaybackRange(state, sync);

    return;
  }

  commitPlaybackClock({ state, sync }, nextMs, elapsedSeconds);
}

/** Clears buffered playback keyframes (called when filters, range, or visual layers change). */
function clearSkyfieldPlaybackKeyframes(): void {
  SKYFIELD_DETAILS_STORE.playbackKeyframes = [];
}

/** Commits an advanced playback clock timestamp, syncing React UI at ~10Hz and camera at 60fps. */
function commitPlaybackClock(
  {
    state,
    sync,
  }: Readonly<{
    state: Readonly<SkyfieldPlaybackState>;
    sync: Readonly<DetailsSync>;
  }>,
  nextMs: number,
  elapsedSeconds: number,
): void {
  SKYFIELD_DETAILS_STORE.playbackClockMs = nextMs;
  SKYFIELD_DETAILS_STORE.playbackDrawing = true;

  const now = Date.now();

  const elapsedMs = now - SKYFIELD_DETAILS_STORE.playbackLastUiSyncMs;

  if (elapsedMs >= UI_SYNC_INTERVAL_MILLISECONDS) {
    SKYFIELD_DETAILS_STORE.playbackLastUiSyncMs = now;
    syncLiveBodyDetails(sync, nextMs);
    // Flushed, so the almanac this dates is in place before the frame draws.
    flushSync(() => {
      setPlayback({ ...state, currentTimeMs: nextMs });
    });
  }

  notifyPlaybackFrames(elapsedSeconds);
}

/** Handles reaching the end of the playback range (stopping or looping cleanly from range start). */
function finishPlaybackRange(
  state: Readonly<SkyfieldPlaybackState>,
  sync: Readonly<DetailsSync>,
): void {
  const targetMs = state.loop ? state.rangeStartMs : state.rangeEndMs;

  if (state.loop) {
    retainRangeStartKeyframe(state.rangeStartMs);
  }

  SKYFIELD_DETAILS_STORE.playbackClockMs = targetMs;
  SKYFIELD_DETAILS_STORE.playbackLastUiSyncMs = Date.now();
  syncLiveBodyDetails(sync, targetMs);
  setPlayback({ ...state, currentTimeMs: targetMs, playing: state.loop });
  notifyPlaybackFrames(0);
}

/** Returns the static empty playback state for server rendering. */
function getEmptySkyfieldPlayback(): SkyfieldPlaybackState {
  return EMPTY_SKYFIELD_PLAYBACK;
}

/** Returns the simulated keyframe interval (ms) for a playback speed (0.5s real-time, capped 1m–1d). */
function getPlaybackKeyframeStepMs(speed: SkyfieldPlaybackSpeed): number {
  return Math.min(
    86_400_000,
    Math.max(60_000, SKYFIELD_SPEED_MINUTES_PER_SECOND[speed] * 30_000),
  );
}

/** Returns the current Skyfield playback state. */
function getSkyfieldPlayback(): SkyfieldPlaybackState {
  return SKYFIELD_DETAILS_STORE.playback;
}

/** Returns the surrounding buffered keyframes for a playback timestamp, if available. */
function getSkyfieldPlaybackBracket(
  timeMs: number,
):
  | undefined
  | { after: SkyfieldPlaybackKeyframe; before: SkyfieldPlaybackKeyframe } {
  const frames = SKYFIELD_DETAILS_STORE.playbackKeyframes;

  if (frames.length === 0) {
    return undefined;
  }

  let before: SkyfieldPlaybackKeyframe | undefined;
  let after: SkyfieldPlaybackKeyframe | undefined;

  for (const frame of frames) {
    if (frame.timeMs <= timeMs) {
      before = frame;
    }

    if (frame.timeMs >= timeMs && after === undefined) {
      after = frame;
    }
  }

  return before !== undefined && after !== undefined
    ? { after, before }
    : undefined;
}

/** Returns the current 60fps playback timestamp (epoch ms). */
function getSkyfieldPlaybackClockMs(): number {
  return SKYFIELD_DETAILS_STORE.playbackClockMs;
}

/** Linearly interpolates body metadata between two bracket keyframes at `timeMs`. */
function interpolateBodyDetails(
  bracket: Readonly<{
    after: SkyfieldPlaybackKeyframe;
    before: SkyfieldPlaybackKeyframe;
  }>,
  timeMs: number,
  clampNumber: DetailsSync["clampNumber"],
): SkyfieldBodyDetail[] {
  const span = bracket.after.timeMs - bracket.before.timeMs;
  const fraction =
    span <= 0 ? 0 : clampNumber((timeMs - bracket.before.timeMs) / span, 0, 1);
  const afterBySlug = new Map<string, SkyfieldBodyDetail>(
    bracket.after.bodies.map((body) => [body.slug, body]),
  );

  return bracket.before.bodies.map((start) => {
    const end = afterBySlug.get(start.slug) ?? start;
    const deltaRightAscension =
      ((((end.rightAscensionHours - start.rightAscensionHours + 36) % 24) +
        24) %
        24) -
      12;
    const deltaLongitude =
      ((((end.eclipticLongitudeDegrees - start.eclipticLongitudeDegrees + 540) %
        360) +
        360) %
        360) -
      180;
    const rightAscensionHours =
      (((start.rightAscensionHours + deltaRightAscension * fraction) % 24) +
        24) %
      24;
    const declinationDegrees =
      start.declinationDegrees +
      (end.declinationDegrees - start.declinationDegrees) * fraction;
    const eclipticLongitudeDegrees =
      (((start.eclipticLongitudeDegrees + deltaLongitude * fraction) % 360) +
        360) %
      360;
    const sign = ZODIAC_SIGNS[Math.floor(eclipticLongitudeDegrees / 30) % 12];

    return {
      ...start,
      declinationDegrees,
      eclipticLongitudeDegrees,
      rightAscensionHours,
      signDegrees: eclipticLongitudeDegrees % 30,
      signName: sign === undefined ? start.signName : sign.name,
    };
  });
}

/** Whether a calendar event spans `activeMs` or peaks within 12 hours of it. */
function isEventActiveAt(
  { end, start }: Readonly<CalendarEventRecord>,
  activeMs: number,
): boolean {
  return end.getTime() <= start.getTime()
    ? Math.abs(start.getTime() - activeMs) <= 12 * 3_600_000
    : start.getTime() - 60_000 <= activeMs &&
        end.getTime() + 60_000 >= activeMs;
}

/** Notifies 60fps playback frame subscribers (used by `useSkyfieldCamera`). */
function notifyPlaybackFrames(elapsedSeconds?: number): void {
  for (const listener of SKYFIELD_DETAILS_STORE.playbackFrameListeners) {
    listener(elapsedSeconds);
  }
}

/** Returns the farthest contiguously buffered timestamp reachable from `clockMs`. */
function readBufferedCeiling(
  clockMs: number,
  rangeEndMs: number,
  stepMs: number,
): number {
  const frames = SKYFIELD_DETAILS_STORE.playbackKeyframes;

  if (frames.length === 0) {
    return rangeEndMs;
  }

  const maximumGap = Math.max(stepMs * 1.5, 86_400_000 * 1.5);
  let ceiling = clockMs;

  for (const frame of frames) {
    if (frame.timeMs <= ceiling) {
      continue;
    }

    if (frame.timeMs - ceiling > maximumGap) {
      break;
    }

    ceiling = frame.timeMs;
  }

  return Math.min(rangeEndMs, ceiling);
}

/** Has listeners draw what they left to a frame that is not coming. */
function releaseSkyfieldPlaybackFrames(): void {
  if (SKYFIELD_DETAILS_STORE.playbackDrawing) {
    SKYFIELD_DETAILS_STORE.playbackDrawing = false;
    notifyPlaybackFrames();
  }
}

/** Resets Skyfield playback to the start of the active date range and pauses. */
function resetPlayback(sync: Readonly<DetailsSync>): void {
  const state = SKYFIELD_DETAILS_STORE.playback;

  retainRangeStartKeyframe(state.rangeStartMs);
  SKYFIELD_DETAILS_STORE.playbackClockMs = state.rangeStartMs;
  SKYFIELD_DETAILS_STORE.playbackLastUiSyncMs = Date.now();
  syncLiveBodyDetails(sync, state.rangeStartMs);
  setPlayback({
    ...state,
    currentTimeMs: state.rangeStartMs,
    playing: false,
  });
}

/** Drops evicted tail keyframes when wrapping or resetting back to `rangeStartMs`. */
function retainRangeStartKeyframe(rangeStartMs: number): void {
  const first = SKYFIELD_DETAILS_STORE.playbackKeyframes.find(
    (frame) => frame.timeMs === rangeStartMs,
  );

  SKYFIELD_DETAILS_STORE.playbackKeyframes = first === undefined ? [] : [first];
}

/** Stores a new playback snapshot and notifies all playback subscribers. */
function setPlayback(next: SkyfieldPlaybackState): void {
  // Stopped playback sends no frames.
  SKYFIELD_DETAILS_STORE.playbackDrawing &&= next.playing;
  SKYFIELD_DETAILS_STORE.playback = next;

  for (const listener of SKYFIELD_DETAILS_STORE.playbackListeners) {
    listener();
  }
}

/** Updates the active Skyfield playback range and resets the clock to its start. */
function setSkyfieldPlaybackRange(
  rangeStartMs: number,
  rangeEndMs: number,
): void {
  const state = SKYFIELD_DETAILS_STORE.playback;

  if (state.rangeStartMs === rangeStartMs && state.rangeEndMs === rangeEndMs) {
    return;
  }

  SKYFIELD_DETAILS_STORE.playbackClockMs = rangeStartMs;
  SKYFIELD_DETAILS_STORE.playbackLastUiSyncMs = Date.now();
  SKYFIELD_DETAILS_STORE.playbackKeyframes = [];
  setPlayback({
    ...state,
    currentTimeMs: rangeStartMs,
    playing: false,
    rangeEndMs,
    rangeStartMs,
  });
}

/** Sets the Skyfield playback speed (simulated time per real second). */
function setSkyfieldPlaybackSpeed(speed: SkyfieldPlaybackSpeed): void {
  setPlayback({ ...SKYFIELD_DETAILS_STORE.playback, speed });
}

/** Inserts or updates a sampled playback keyframe in ascending time order. */
function storeSkyfieldPlaybackKeyframe(frame: SkyfieldPlaybackKeyframe): void {
  const frames: SkyfieldPlaybackKeyframe[] = [];
  let inserted = false;

  for (const entry of SKYFIELD_DETAILS_STORE.playbackKeyframes) {
    if (entry.timeMs === frame.timeMs) {
      continue;
    }

    if (!inserted && frame.timeMs < entry.timeMs) {
      frames.push(frame);
      inserted = true;
    }

    frames.push(entry);
  }

  if (!inserted) {
    frames.push(frame);
  }

  if (frames.length > 64) {
    frames.splice(1, frames.length - 64);
  }

  SKYFIELD_DETAILS_STORE.playbackKeyframes = frames;

  for (const listener of SKYFIELD_DETAILS_STORE.playbackFrameListeners) {
    listener();
  }
}

/** Subscribes to Skyfield playback state updates for `useSyncExternalStore`. */
function subscribeSkyfieldPlayback(listener: () => void): () => void {
  SKYFIELD_DETAILS_STORE.playbackListeners.add(listener);

  return () => {
    SKYFIELD_DETAILS_STORE.playbackListeners.delete(listener);
  };
}

/** Subscribes to 60fps Skyfield playback animation frames without React re-renders. */
function subscribeSkyfieldPlaybackFrame(
  listener: (elapsedSeconds?: number) => void,
): () => void {
  SKYFIELD_DETAILS_STORE.playbackFrameListeners.add(listener);

  return () => {
    SKYFIELD_DETAILS_STORE.playbackFrameListeners.delete(listener);
  };
}

/** Publishes interpolated body details for `timeMs` keeping the constellations and star metadata. */
function syncLiveBodyDetails(
  {
    clampNumber,
    getSkyfieldDetails,
    publishSkyfieldDetails,
  }: Readonly<DetailsSync>,
  timeMs: number,
): void {
  const bracket = getSkyfieldPlaybackBracket(timeMs);

  if (bracket === undefined || bracket.before.bodies.length === 0) {
    return;
  }

  publishSkyfieldDetails({
    ...getSkyfieldDetails(),
    bodies: interpolateBodyDetails(bracket, timeMs, clampNumber),
  });
}

/** Toggles Skyfield playback between playing and paused (restarting from start if at end). */
function togglePlayback(sync: Readonly<DetailsSync>): void {
  const state = SKYFIELD_DETAILS_STORE.playback;
  const restart =
    !state.playing &&
    SKYFIELD_DETAILS_STORE.playbackClockMs >= state.rangeEndMs;
  const currentTimeMs = restart
    ? state.rangeStartMs
    : SKYFIELD_DETAILS_STORE.playbackClockMs;

  if (restart) {
    retainRangeStartKeyframe(state.rangeStartMs);
  }

  SKYFIELD_DETAILS_STORE.playbackClockMs = currentTimeMs;
  SKYFIELD_DETAILS_STORE.playbackLastUiSyncMs = Date.now();
  syncLiveBodyDetails(sync, currentTimeMs);
  // Pausing, so what waited for a frame is drawn now.
  releaseSkyfieldPlaybackFrames();
  setPlayback({
    ...state,
    currentTimeMs,
    playing: !state.playing,
  });
}

/** Toggles whether Skyfield playback loops when it reaches the end of the range. */
function toggleSkyfieldPlaybackLoop(): void {
  const state = SKYFIELD_DETAILS_STORE.playback;

  setPlayback({ ...state, loop: !state.loop });
}

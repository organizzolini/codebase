import { SkyfieldDocument } from "../../../../../../../../graphql/generated/operations";
import { queryApi } from "../../../../../../events-api.utilities";
import {
  getSkyfieldDetails,
  publishSkyfieldDetails,
} from "../../skyfield-details.utilities";
import {
  EMPTY_SKYFIELD_PLAYBACK,
  SKYFIELD_DETAILS_STORE,
  SKYFIELD_SPEED_MINUTES_PER_SECOND,
} from "../../skyfield.constants";

import type {
  SkyfieldInput,
  SkyfieldQuery,
} from "../../../../../../../../graphql/generated/operations";
import type {
  SkyfieldPlaybackKeyframe,
  SkyfieldPlaybackSpeed,
  SkyfieldPlaybackState,
} from "../../skyfield.types";
import type {
  SkyfieldQueueItem,
  SkyfieldRequestState,
} from "../../use-skyfield.types";

// 🌎 Public Functions

/** Advances Skyfield playback by `elapsedSeconds` at constant speed, clamping to buffered keyframes. */
export function advanceSkyfieldPlayback(elapsedSeconds: number): void {
  const state = SKYFIELD_DETAILS_STORE.playback;

  if (!state.playing || state.rangeEndMs <= state.rangeStartMs) {
    return;
  }

  const clockMs = SKYFIELD_DETAILS_STORE.playbackClockMs;
  const ceiling = readBufferedCeiling(clockMs, state.rangeEndMs);

  if (ceiling <= clockMs && clockMs < state.rangeEndMs) {
    return;
  }

  const speed = SKYFIELD_SPEED_MINUTES_PER_SECOND[state.speed];
  const nextMs = Math.min(ceiling, clockMs + elapsedSeconds * speed * 60_000);

  commitPlaybackClock(state, nextMs);
}

/** Clears buffered playback keyframes (called when filters, range, or visual layers change). */
export function clearSkyfieldPlaybackKeyframes(): void {
  SKYFIELD_DETAILS_STORE.playbackKeyframes = [];
}

/** Drains queued skyfield queries one at a time so playback lookahead stays smooth. */
export async function drainSkyfieldQueue(
  state: SkyfieldRequestState,
  setBuilt: (skyfield: SkyfieldQuery["skyfield"]) => void,
): Promise<void> {
  if (state.inFlight) {
    return;
  }

  state.inFlight = true;

  while (isStillMounted(state)) {
    const request = state.queue.shift();

    if (request === undefined) {
      break;
    }

    try {
      const { skyfield } = await queryApi(SkyfieldDocument, {
        ...(request.includeDetails ? { includeDetails: true } : {}),
        input: request.input,
      });

      if (isStillMounted(state)) {
        applySkyfieldResponse(request, skyfield, { setBuilt, state });
        publishResponseDetails(request, skyfield);
      }
    } catch (error: unknown) {
      console.error("The skyfield could not be loaded", error);
    }
  }

  state.inFlight = false;
}

/** Enqueues up to five lightweight ephemeris keyframes (current bracket + lookahead) during playback. */
export function enqueueLookaheadKeyframes(
  state: SkyfieldRequestState,
  baseInput: SkyfieldInput,
  playback: Readonly<SkyfieldPlaybackState>,
): void {
  const stepMs = getPlaybackKeyframeStepMs(playback.speed);
  const index = Math.floor(
    Math.max(0, playback.currentTimeMs - playback.rangeStartMs) / stepMs,
  );
  const lightweightBase: SkyfieldInput = {
    ...baseInput,
    constellations: ["none"],
    ecliptic: false,
    showStars: false,
    signPie: false,
    signs: ["none"],
  };

  for (let offset = 0; offset < 5; offset += 1) {
    const targetMs = Math.min(
      playback.rangeEndMs,
      playback.rangeStartMs + (index + offset) * stepMs,
    );

    const hasBuffered = SKYFIELD_DETAILS_STORE.playbackKeyframes.some(
      (frame) => frame.timeMs === targetMs,
    );

    if (!hasBuffered && !state.queue.some((item) => item.timeMs === targetMs)) {
      state.queue.push({
        commitSvg: false,
        includeDetails: true,
        input: { ...lightweightBase, time: new Date(targetMs).toISOString() },
        timeMs: targetMs,
      });
    }
  }
}

/** Enqueues a full SVG update when base inputs or paused time change. */
export function enqueuePrimarySkyfieldRequest(
  state: SkyfieldRequestState,
  context: Readonly<{
    baseInput: SkyfieldInput;
    includeDetails: boolean;
    playback: Readonly<SkyfieldPlaybackState>;
  }>,
): void {
  const { baseInput, includeDetails, playback } = context;
  const baseKey = JSON.stringify(baseInput);
  const { activeTime, timeMs } = resolveActiveRequestTime(
    baseInput,
    includeDetails,
    playback,
  );
  const baseChanged = state.baseKey !== baseKey;

  if (baseChanged) {
    state.baseKey = baseKey;
    state.lastCommittedTime = undefined;
    state.fetchedTimes.clear();
    clearSkyfieldPlaybackKeyframes();
  }

  if (
    baseChanged ||
    (!playback.playing && activeTime !== state.lastCommittedTime)
  ) {
    state.queue = [
      {
        commitSvg: true,
        includeDetails,
        input:
          activeTime === undefined
            ? baseInput
            : { ...baseInput, time: activeTime },
        timeMs,
      },
    ];
  }
}

/** Enqueues the primary skyfield query plus lookahead keyframes when playback is running. */
export function enqueueSkyfieldRequests(
  state: SkyfieldRequestState,
  context: Readonly<{
    baseInput: SkyfieldInput;
    includeDetails: boolean;
    playback: Readonly<SkyfieldPlaybackState>;
  }>,
): void {
  enqueuePrimarySkyfieldRequest(state, context);
  if (
    context.includeDetails &&
    context.playback.playing &&
    context.playback.rangeStartMs > 0
  ) {
    enqueueLookaheadKeyframes(state, context.baseInput, context.playback);
  }
}

/** Returns the static empty playback state for server rendering. */
export function getEmptySkyfieldPlayback(): SkyfieldPlaybackState {
  return EMPTY_SKYFIELD_PLAYBACK;
}

/** Returns the simulated keyframe interval (ms) for a playback speed (0.5s real-time, capped 1m–1d). */
export function getPlaybackKeyframeStepMs(
  speed: SkyfieldPlaybackSpeed,
): number {
  return Math.min(
    86_400_000,
    Math.max(60_000, SKYFIELD_SPEED_MINUTES_PER_SECOND[speed] * 30_000),
  );
}

/** Returns the current Skyfield playback state. */
export function getSkyfieldPlayback(): SkyfieldPlaybackState {
  return SKYFIELD_DETAILS_STORE.playback;
}

/** Returns the surrounding buffered keyframes for a playback timestamp, if available. */
export function getSkyfieldPlaybackBracket(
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
export function getSkyfieldPlaybackClockMs(): number {
  return SKYFIELD_DETAILS_STORE.playbackClockMs;
}

/** Resets Skyfield playback to the start of the active date range and pauses. */
export function resetSkyfieldPlayback(): void {
  const state = SKYFIELD_DETAILS_STORE.playback;

  SKYFIELD_DETAILS_STORE.playbackClockMs = state.rangeStartMs;
  SKYFIELD_DETAILS_STORE.playbackLastUiSyncMs = Date.now();
  setPlayback({
    ...state,
    currentTimeMs: state.rangeStartMs,
    playing: false,
  });
}

/** Updates the active Skyfield playback range and resets the clock to its start. */
export function setSkyfieldPlaybackRange(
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
export function setSkyfieldPlaybackSpeed(speed: SkyfieldPlaybackSpeed): void {
  setPlayback({ ...SKYFIELD_DETAILS_STORE.playback, speed });
}

/** Inserts or updates a sampled playback keyframe in ascending time order. */
export function storeSkyfieldPlaybackKeyframe(
  frame: SkyfieldPlaybackKeyframe,
): void {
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
export function subscribeSkyfieldPlayback(listener: () => void): () => void {
  SKYFIELD_DETAILS_STORE.playbackListeners.add(listener);

  return () => {
    SKYFIELD_DETAILS_STORE.playbackListeners.delete(listener);
  };
}

/** Subscribes to 60fps Skyfield playback animation frames without React re-renders. */
export function subscribeSkyfieldPlaybackFrame(
  listener: () => void,
): () => void {
  SKYFIELD_DETAILS_STORE.playbackFrameListeners.add(listener);

  return () => {
    SKYFIELD_DETAILS_STORE.playbackFrameListeners.delete(listener);
  };
}

/** Toggles Skyfield playback between playing and paused (restarting from start if at end). */
export function toggleSkyfieldPlayback(): void {
  const state = SKYFIELD_DETAILS_STORE.playback;
  const restart =
    !state.playing &&
    SKYFIELD_DETAILS_STORE.playbackClockMs >= state.rangeEndMs;
  const currentTimeMs = restart
    ? state.rangeStartMs
    : SKYFIELD_DETAILS_STORE.playbackClockMs;

  SKYFIELD_DETAILS_STORE.playbackClockMs = currentTimeMs;
  SKYFIELD_DETAILS_STORE.playbackLastUiSyncMs = Date.now();
  setPlayback({
    ...state,
    currentTimeMs,
    playing: !state.playing,
  });
}

/** Toggles whether Skyfield playback loops when it reaches the end of the range. */
export function toggleSkyfieldPlaybackLoop(): void {
  const state = SKYFIELD_DETAILS_STORE.playback;

  setPlayback({ ...state, loop: !state.loop });
}

// 🔏 Private Functions

/** Applies a loaded skyfield response, buffering playback keyframes and updating details. */
function applySkyfieldResponse(
  request: Readonly<SkyfieldQueueItem>,
  skyfield: SkyfieldQuery["skyfield"],
  context: Readonly<{
    setBuilt: (skyfield: SkyfieldQuery["skyfield"]) => void;
    state: SkyfieldRequestState;
  }>,
): void {
  if (request.timeMs !== undefined && skyfield.bodies !== undefined) {
    context.state.fetchedTimes.add(request.timeMs);
    storeSkyfieldPlaybackKeyframe({
      aspectsMarkup: extractAspectsMarkup(skyfield.svg),
      bodies: skyfield.bodies,
      timeMs: request.timeMs,
    });
  }

  if (request.commitSvg) {
    context.state.lastCommittedTime = request.input.time ?? undefined;
    context.setBuilt(skyfield);
  }
}

/** Commits an advanced playback clock timestamp, syncing React UI at ~10Hz and camera at 60fps. */
function commitPlaybackClock(
  state: Readonly<SkyfieldPlaybackState>,
  nextMs: number,
): void {
  if (nextMs >= state.rangeEndMs) {
    const targetMs = state.loop ? state.rangeStartMs : state.rangeEndMs;

    SKYFIELD_DETAILS_STORE.playbackClockMs = targetMs;
    SKYFIELD_DETAILS_STORE.playbackLastUiSyncMs = Date.now();
    setPlayback({
      ...state,
      currentTimeMs: targetMs,
      playing: state.loop,
    });
    notifyPlaybackFrames();

    return;
  }

  SKYFIELD_DETAILS_STORE.playbackClockMs = nextMs;
  notifyPlaybackFrames();

  const now = Date.now();

  if (now - SKYFIELD_DETAILS_STORE.playbackLastUiSyncMs >= 100) {
    SKYFIELD_DETAILS_STORE.playbackLastUiSyncMs = now;
    setPlayback({ ...state, currentTimeMs: nextMs });
  }
}

/** Extracts the `<g data-layer="aspects">...</g>` markup from a skyfield SVG. */
function extractAspectsMarkup(svg: string): string {
  if (!svg.includes('data-layer="aspects"')) {
    return "";
  }

  const parsed = new DOMParser().parseFromString(svg, "image/svg+xml");

  return parsed.querySelector('[data-layer="aspects"]')?.outerHTML ?? "";
}

/** Reads the mutable mount flag without TypeScript narrowing across async boundaries. */
function isStillMounted(state: Readonly<{ mounted: boolean }>): boolean {
  return state.mounted;
}

/** Notifies 60fps playback frame subscribers (used by `useSkyfieldCamera`). */
function notifyPlaybackFrames(): void {
  for (const listener of SKYFIELD_DETAILS_STORE.playbackFrameListeners) {
    listener();
  }
}

/** Publishes optional body and constellation metadata returned by a skyfield response. */
function publishResponseDetails(
  request: Readonly<SkyfieldQueueItem>,
  skyfield: SkyfieldQuery["skyfield"],
): void {
  if (!request.commitSvg && skyfield.bodies !== undefined) {
    publishSkyfieldDetails({
      bodies: skyfield.bodies,
      constellations: getSkyfieldDetails().constellations,
    });
  } else if (
    skyfield.bodies !== undefined ||
    skyfield.constellations !== undefined
  ) {
    publishSkyfieldDetails({
      bodies: skyfield.bodies ?? [],
      constellations: skyfield.constellations ?? [],
    });
  }
}

/** Returns the farthest buffered timestamp reachable from `clockMs`, or `rangeEndMs` if unbuffered. */
function readBufferedCeiling(clockMs: number, rangeEndMs: number): number {
  const last = SKYFIELD_DETAILS_STORE.playbackKeyframes.at(-1);

  if (last === undefined) {
    return rangeEndMs;
  }

  return Math.max(last.timeMs, clockMs);
}

/** Resolves the active epoch timestamp and ISO string for a primary skyfield query. */
function resolveActiveRequestTime(
  baseInput: SkyfieldInput,
  includeDetails: boolean,
  playback: Readonly<SkyfieldPlaybackState>,
): { activeTime: string | undefined; timeMs: number | undefined } {
  const timeMs =
    includeDetails && playback.rangeStartMs > 0
      ? playback.currentTimeMs
      : undefined;

  return {
    activeTime:
      timeMs === undefined
        ? (baseInput.time ?? undefined)
        : new Date(timeMs).toISOString(),
    timeMs,
  };
}

/** Stores a new playback snapshot and notifies all playback subscribers. */
function setPlayback(next: SkyfieldPlaybackState): void {
  SKYFIELD_DETAILS_STORE.playback = next;

  for (const listener of SKYFIELD_DETAILS_STORE.playbackListeners) {
    listener();
  }
}

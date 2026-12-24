import { SkyfieldDocument } from "../../../../graphql/generated/operations";
import { queryApi } from "../../../calendar-frame/events-api.utilities";
import {
  clearSkyfieldPlaybackKeyframes,
  getPlaybackKeyframeStepMs,
  storeSkyfieldPlaybackKeyframe,
} from "../../components/layout-skyfield/hooks/use-skyfield-explorer/skyfield-playback.utilities";
import { normalizeSlug } from "../use-skyfield-overrides/skyfield-geometry.utilities";
import { publishSkyfieldDetails } from "../use-skyfield-overrides/skyfield-store.utilities";

import { SKYFIELD_DETAILS_STORE } from "./skyfield.constants";

import type {
  SkyfieldInput,
  SkyfieldQuery,
} from "../../../../graphql/generated/operations";
import type {
  SkyfieldDetailsSnapshot,
  SkyfieldPlaybackState,
} from "./skyfield.types";
import type {
  SkyfieldBuilt,
  SkyfieldQueueItem,
  SkyfieldRequestState,
} from "./use-skyfield.types";

// 🌎 Public Functions

/** Drains queued skyfield queries one at a time, discarding any response from a superseded generation. */
export async function drainSkyfieldQueue(
  state: SkyfieldRequestState,
  setBuilt: (built: SkyfieldBuilt) => void,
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

    if (isSettledRequest(request, state)) {
      continue;
    }

    const skyfield = await fetchSkyfieldFrame(request);

    if (skyfield !== null && isCurrentRequest(request, state)) {
      bufferPlaybackFrame(request, skyfield);

      if (request.commitSky) {
        commitSkyfieldFrame(request, skyfield, { setBuilt, state });
      }
    }
  }

  state.inFlight = false;
}

/** Enqueues up to twelve lightweight ephemeris keyframes (current bracket + lookahead) during playback. */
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

  for (let offset = 0; offset < 12; offset += 1) {
    const targetMs = Math.min(
      playback.rangeEndMs,
      playback.rangeStartMs + (index + offset) * stepMs,
    );
    const hasBuffered = SKYFIELD_DETAILS_STORE.playbackKeyframes.some(
      (frame) => frame.timeMs === targetMs,
    );

    if (
      !hasBuffered &&
      !state.queue.some(
        (item) =>
          item.generation === state.generation && item.timeMs === targetMs,
      )
    ) {
      state.queue.push({
        commitSky: false,
        generation: state.generation,
        includeDetails: true,
        input: { ...lightweightBase, time: new Date(targetMs).toISOString() },
        timeMs: targetMs,
      });
    }
  }
}

/** Enqueues a full sky update when base inputs or paused time change, advancing generation on supersession. */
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
    state.generation += 1;
    state.lastCommittedTime = undefined;
    clearSkyfieldPlaybackKeyframes();
  }

  if (
    baseChanged ||
    (!playback.playing && activeTime !== state.lastCommittedTime)
  ) {
    state.queue = [
      {
        commitSky: true,
        generation: state.generation,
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

/** The newer answer, keeping the drawn sky's identity while nothing it draws changed. */
export function keepSkyfield(
  last: null | SkyfieldBuilt,
  next: SkyfieldBuilt,
): SkyfieldBuilt {
  // The moment asked for shows only through what the sky answers.
  const read = (committed: SkyfieldBuilt["committed"]): string =>
    JSON.stringify(
      committed && {
        ...committed,
        input: { ...committed.input, time: undefined },
      },
    );

  return read(last?.committed) === read(next.committed)
    ? { committed: last?.committed, measurements: next.measurements }
    : next;
}

// 🔏 Private Functions

/** Buffers a loaded skyfield frame into the playback interpolation store when timed. */
function bufferPlaybackFrame(
  request: Readonly<SkyfieldQueueItem>,
  skyfield: SkyfieldQuery["skyfield"],
): void {
  if (request.timeMs !== undefined && skyfield.bodies !== undefined) {
    storeSkyfieldPlaybackKeyframe({
      bodies: skyfield.bodies,
      timeMs: request.timeMs,
    });
  }
}

/** Commits a primary skyfield frame's sky and publishes its body and constellation details. */
function commitSkyfieldFrame(
  request: Readonly<SkyfieldQueueItem>,
  skyfield: SkyfieldQuery["skyfield"],
  context: Readonly<{
    setBuilt: (built: SkyfieldBuilt) => void;
    state: SkyfieldRequestState;
  }>,
): void {
  context.state.lastCommittedTime = request.input.time ?? undefined;
  context.setBuilt(toBuiltSky(request.input, skyfield));

  if ((skyfield.bodies ?? skyfield.constellations) !== undefined) {
    const constellations = skyfield.constellations ?? [];
    const segments = listDrawnSegments(skyfield, request.input);
    const drawnConstellations = new Set<string>();

    // Slugged here, to keep the call stack shallow.
    for (const name of listDrawnNames(constellations, segments)) {
      drawnConstellations.add(normalizeSlug(name));
    }

    publishSkyfieldDetails({
      bodies: skyfield.bodies ?? [],
      constellations,
      drawnConstellations,
      drawnStars: listDrawnStars(skyfield),
      namedStars: skyfield.namedStars ?? [],
    });
  }
}

/** Executes one queued skyfield GraphQL query, returning `null` on failure. */
async function fetchSkyfieldFrame(
  request: Readonly<SkyfieldQueueItem>,
): Promise<null | SkyfieldQuery["skyfield"]> {
  try {
    const { skyfield } = await queryApi(SkyfieldDocument, {
      ...(request.includeDetails ? { includeDetails: true } : {}),
      ...(request.commitSky
        ? {
            includeBoundaries: request.input.boundaries === true,
            includeSky: true,
          }
        : {}),
      input: request.input,
    });

    return skyfield;
  } catch (error: unknown) {
    console.error("The skyfield could not be loaded", error);

    return null;
  }
}

/** Whether `request` still matches the active mounted generation. */
function isCurrentRequest(
  request: Readonly<SkyfieldQueueItem>,
  state: Readonly<SkyfieldRequestState>,
): boolean {
  return isStillMounted(state) && request.generation === state.generation;
}

/** Whether a queued request is superseded, or its keyframe arrived while it waited. */
function isSettledRequest(
  request: Readonly<SkyfieldQueueItem>,
  state: Readonly<SkyfieldRequestState>,
): boolean {
  return (
    request.generation !== state.generation ||
    (!request.commitSky &&
      SKYFIELD_DETAILS_STORE.playbackKeyframes.some(
        (frame) => frame.timeMs === request.timeMs,
      ))
  );
}

/** Reads the mutable mount flag without TypeScript narrowing across async boundaries. */
function isStillMounted(state: Readonly<{ mounted: boolean }>): boolean {
  return state.mounted;
}

/** Names of the constellations with a drawn figure segment. */
function listDrawnNames(
  constellations: SkyfieldDetailsSnapshot["constellations"],
  segments: readonly Readonly<{ designation: string }>[],
): string[] {
  const keys = new Set<string>();
  const names: string[] = [];

  // Loops, not callbacks: this call stack is at the depth limit.
  for (const { designation } of segments) {
    keys.add(designation);
  }

  for (const { designation, name } of constellations) {
    if (keys.has(designation) || keys.has(name)) {
      names.push(name);
    }
  }

  return names;
}

/** The figure segments a sky draws: none while the lines are off. */
function listDrawnSegments(
  { sky }: SkyfieldQuery["skyfield"],
  { lines }: Readonly<SkyfieldInput>,
): readonly Readonly<{ designation: string }>[] {
  return lines === false ? [] : (sky?.constellationSegments ?? []);
}

/** The Hipparcos numbers of the stars a sky draws; 0 marks none. */
function listDrawnStars({
  sky,
}: SkyfieldQuery["skyfield"]): ReadonlySet<number> {
  const numbers = new Set<number>();

  for (const { hipparcosNumber } of sky?.stars ?? []) {
    numbers.add(hipparcosNumber);
  }

  numbers.delete(0);

  return numbers;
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

/** An answer as the backdrop holds it, with the sky when it carried one. */
function toBuiltSky(
  input: SkyfieldInput,
  skyfield: SkyfieldQuery["skyfield"],
): SkyfieldBuilt {
  return {
    committed: skyfield.sky && {
      bodies: skyfield.bodies ?? [],
      input,
      sky: skyfield.sky,
    },
    measurements: skyfield.measurements,
  };
}

import { useMemo } from "react";

import { SkyfieldDocument } from "../../../../../../graphql/generated/operations";
import { queryApi } from "../../../../../calendar-frame/events-api.constants";
import { useSkyfieldPlayback } from "../../../../components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback";
import { normalizeSlug } from "../../../use-skyfield-overrides/skyfield-geometry.utilities";
import { useSkyfieldStore } from "../../../use-skyfield-store/use-skyfield-store";
import { SKYFIELD_DETAILS_STORE } from "../../skyfield.constants";

import type {
  SkyfieldInput,
  SkyfieldQuery,
} from "../../../../../../graphql/generated/operations";
import type {
  SkyfieldDetailsSnapshot,
  SkyfieldPlaybackState,
} from "../../skyfield.types";
import type {
  SkyfieldCommitted,
  SkyfieldQueueItem,
  SkyfieldRequestState,
} from "../../use-skyfield.types";
import type {
  PrimaryRequest,
  QueueStores,
  UseSkyfieldQueueResult,
} from "./use-skyfield-queue.types";

// 🧩 Hook

/**
 * Queues, fetches and keeps the skies the API answers with.
 */
export function useSkyfieldQueue(): UseSkyfieldQueueResult {
  // 🪝 Hooks
  const {
    clearSkyfieldPlaybackKeyframes,
    getPlaybackKeyframeStepMs,
    storeSkyfieldPlaybackKeyframe,
  } = useSkyfieldPlayback();
  const { publishSkyfieldDetails } = useSkyfieldStore();

  // 🏗 Setup

  // 💪 Handlers
  const queue = useMemo(
    () =>
      createQueue({
        clearSkyfieldPlaybackKeyframes,
        getPlaybackKeyframeStepMs,
        publishSkyfieldDetails,
        storeSkyfieldPlaybackKeyframe,
      }),
    [
      clearSkyfieldPlaybackKeyframes,
      getPlaybackKeyframeStepMs,
      publishSkyfieldDetails,
      storeSkyfieldPlaybackKeyframe,
    ],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    carrySkyfield,
    ...queue,
    keepSkyfield,
  };
}

// 🔏 Private Functions

/** Buffers a loaded skyfield frame into the playback interpolation store when timed. */
function bufferPlaybackFrame(
  { storeSkyfieldPlaybackKeyframe }: Readonly<QueueStores>,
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

/** A layout's sky as the other draws it until its own arrives: what both share, at the other's angle. */
function carrySkyfield(
  { interactive, sky }: SkyfieldCommitted,
  localSiderealDegrees: number,
): SkyfieldCommitted {
  return {
    bodies: [],
    interactive: !interactive,
    sky: {
      ...sky,
      activeSeasonArc: null,
      hexadecans: [],
      localSiderealDegrees,
      seasonLabels: [],
      signBoundaries: [],
      signLabels: [],
      signPortionLabels: [],
      signSubdivisions: [],
      solarApsides: [],
      wheelDivisions: [],
    },
  };
}

/** Commits a primary skyfield frame's sky and publishes its body and constellation details. */
function commitSkyfieldFrame(
  request: Readonly<SkyfieldQueueItem>,
  {
    bodies = [],
    constellations,
    namedStars = [],
    sky,
  }: SkyfieldQuery["skyfield"],
  context: Readonly<{
    commitSky: (sky: SkyfieldCommitted) => void;
    state: SkyfieldRequestState;
    stores: Readonly<QueueStores>;
  }>,
): void {
  context.state.lastCommittedTime = request.input.time ?? undefined;

  if (sky === undefined) {
    return;
  }

  context.commitSky({ bodies, interactive: request.includeDetails, sky });

  if (constellations !== undefined) {
    const drawnConstellations = new Set<string>();

    // Slugged here, to keep the call stack shallow.
    for (const name of listDrawnNames(
      constellations,
      sky.constellationSegments,
    )) {
      drawnConstellations.add(normalizeSlug(name));
    }

    context.stores.publishSkyfieldDetails({
      bodies,
      constellations,
      drawnConstellations,
      drawnStars: listDrawnStars(sky.stars),
      namedStars,
    });
  }
}

/** The queue over one set of stores. */
function createQueue(
  stores: Readonly<QueueStores>,
): Pick<
  UseSkyfieldQueueResult,
  | "drainSkyfieldQueue"
  | "enqueueLookaheadKeyframes"
  | "enqueuePrimarySkyfieldRequest"
> {
  return {
    drainSkyfieldQueue: async (state, commitSky) => {
      await drainQueue(stores, state, commitSky);
    },
    enqueueLookaheadKeyframes: (state, baseInput, playback) => {
      enqueueLookahead(stores.getPlaybackKeyframeStepMs, state, {
        baseInput,
        playback,
      });
    },
    enqueuePrimarySkyfieldRequest: (state, context) => {
      enqueuePrimary(stores.clearSkyfieldPlaybackKeyframes, state, context);
    },
  };
}

/** Drains queued skyfield queries one at a time, discarding any response from a superseded generation. */
async function drainQueue(
  stores: Readonly<QueueStores>,
  state: SkyfieldRequestState,
  commitSky: (sky: SkyfieldCommitted) => void,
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
      bufferPlaybackFrame(stores, request, skyfield);

      if (request.commitSky) {
        commitSkyfieldFrame(request, skyfield, { commitSky, state, stores });
      }
    }
  }

  state.inFlight = false;
}

/** Enqueues up to twelve lightweight ephemeris keyframes (current bracket + lookahead) during playback. */
function enqueueLookahead(
  getPlaybackKeyframeStepMs: QueueStores["getPlaybackKeyframeStepMs"],
  state: SkyfieldRequestState,
  {
    baseInput,
    playback,
  }: Readonly<{
    baseInput: SkyfieldInput;
    playback: Readonly<SkyfieldPlaybackState>;
  }>,
): void {
  const stepMs = getPlaybackKeyframeStepMs(playback.speed);
  const index = Math.floor(
    Math.max(0, playback.currentTimeMs - playback.rangeStartMs) / stepMs,
  );
  const lightweightBase: SkyfieldInput = {
    ...baseInput,
    constellations: ["none"],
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
function enqueuePrimary(
  clearSkyfieldPlaybackKeyframes: QueueStores["clearSkyfieldPlaybackKeyframes"],
  state: SkyfieldRequestState,
  context: Readonly<PrimaryRequest>,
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

/** Executes one queued skyfield GraphQL query, returning `null` on failure. */
async function fetchSkyfieldFrame(
  request: Readonly<SkyfieldQueueItem>,
): Promise<null | SkyfieldQuery["skyfield"]> {
  try {
    const { skyfield } = await queryApi(SkyfieldDocument, {
      ...(request.includeDetails ? { includeDetails: true } : {}),
      ...(request.commitSky ? { includeSky: true } : {}),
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

/** The newer sky, or the drawn one while nothing in it changed. */
function keepSkyfield(
  last: null | SkyfieldCommitted,
  next: SkyfieldCommitted,
): SkyfieldCommitted {
  return JSON.stringify(last) === JSON.stringify(next) && last ? last : next;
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

/** The Hipparcos numbers of the stars a sky draws; 0 marks none. */
function listDrawnStars(
  stars: readonly Readonly<{ hipparcosNumber: number }>[],
): ReadonlySet<number> {
  const numbers = new Set<number>();

  for (const { hipparcosNumber } of stars) {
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

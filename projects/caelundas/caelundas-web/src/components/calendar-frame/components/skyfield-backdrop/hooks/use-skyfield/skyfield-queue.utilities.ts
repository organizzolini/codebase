import { SkyfieldDocument } from "../../../../../../graphql/generated/operations";
import { queryApi } from "../../../../events-api.utilities";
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
} from "../../../../../../graphql/generated/operations";
import type { SkyfieldPlaybackState } from "./skyfield.types";
import type {
  SkyfieldQueueItem,
  SkyfieldRequestState,
} from "./use-skyfield.types";

// 🌎 Public Functions

/** Drains queued skyfield queries one at a time, discarding any response from a superseded generation. */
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

    if (request.generation !== state.generation) {
      continue;
    }

    const skyfield = await fetchSkyfieldFrame(request);

    if (skyfield !== null && isCurrentRequest(request, state)) {
      bufferPlaybackFrame(request, skyfield);

      if (request.commitSvg) {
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
        commitSvg: false,
        generation: state.generation,
        includeDetails: true,
        input: { ...lightweightBase, time: new Date(targetMs).toISOString() },
        timeMs: targetMs,
      });
    }
  }
}

/** Enqueues a full SVG update when base inputs or paused time change, advancing generation on supersession. */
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
        commitSvg: true,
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

// 🔏 Private Functions

/** Buffers a loaded skyfield frame into the playback interpolation store when timed. */
function bufferPlaybackFrame(
  request: Readonly<SkyfieldQueueItem>,
  skyfield: SkyfieldQuery["skyfield"],
): void {
  if (request.timeMs !== undefined && skyfield.bodies !== undefined) {
    storeSkyfieldPlaybackKeyframe({
      aspectsMarkup: extractAspectsMarkup(skyfield.svg),
      bodies: skyfield.bodies,
      timeMs: request.timeMs,
    });
  }
}

/** Commits a primary skyfield frame's SVG and publishes its body and constellation details. */
function commitSkyfieldFrame(
  request: Readonly<SkyfieldQueueItem>,
  skyfield: SkyfieldQuery["skyfield"],
  context: Readonly<{
    setBuilt: (skyfield: SkyfieldQuery["skyfield"]) => void;
    state: SkyfieldRequestState;
  }>,
): void {
  context.state.lastCommittedTime = request.input.time ?? undefined;
  context.setBuilt(skyfield);

  if ((skyfield.bodies ?? skyfield.constellations) !== undefined) {
    const drawnConstellations = new Set<string>();

    // Slugged here, to keep the call stack shallow.
    for (const name of listDrawnNames(skyfield)) {
      drawnConstellations.add(normalizeSlug(name));
    }

    publishSkyfieldDetails({
      bodies: skyfield.bodies ?? [],
      constellations: skyfield.constellations ?? [],
      drawnConstellations,
      drawnStars: listDrawnStars(skyfield.svg),
      namedStars: skyfield.namedStars ?? [],
    });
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

/** Executes one queued skyfield GraphQL query, returning `null` on failure. */
async function fetchSkyfieldFrame(
  request: Readonly<SkyfieldQueueItem>,
): Promise<null | SkyfieldQuery["skyfield"]> {
  try {
    const { skyfield } = await queryApi(SkyfieldDocument, {
      ...(request.includeDetails ? { includeDetails: true } : {}),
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

/** Reads the mutable mount flag without TypeScript narrowing across async boundaries. */
function isStillMounted(state: Readonly<{ mounted: boolean }>): boolean {
  return state.mounted;
}

/** The constellations a sky's markup draws figures for, keyed by designation. */
function listDrawnNames({
  constellations = [],
  svg,
}: SkyfieldQuery["skyfield"]): string[] {
  const keys = new Set<string | undefined>();
  const names: string[] = [];

  for (const match of svg.matchAll(/data-constellation="([^"]*)"/g)) {
    keys.add(match[1]);
  }

  for (const { designation, name } of constellations) {
    if (keys.has(designation) || keys.has(name)) {
      names.push(name);
    }
  }

  return names;
}

/** The Hipparcos numbers of the stars in a sky's markup; 0 marks none. */
function listDrawnStars(svg: string): ReadonlySet<number> {
  const numbers = new Set<number>();

  for (const match of svg.matchAll(/data-star="(\d+)\|/g)) {
    numbers.add(Number(match[1]));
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

import { useRouterState } from "@tanstack/react-router";
import {
  useEffect,
  useMemo,
  useReducer,
  useRef as useReference,
  useSyncExternalStore,
} from "react";

import { parseLayoutName } from "../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities";
import {
  getEmptySkyfieldPlayback,
  getSkyfieldPlayback,
  subscribeSkyfieldPlayback,
} from "../../components/layout-skyfield/hooks/use-skyfield-explorer/skyfield-playback.utilities";
import { scanSkyfieldCalendarEvents } from "../../components/layout-skyfield/skyfield-almanac.utilities";
import { useConstellationName } from "../use-constellation-name/use-constellation-name";
import { computeSiderealDegrees } from "../use-skyfield-overrides/skyfield-geometry.utilities";
import {
  getEmptySkyfieldEvents,
  getSkyfieldEvents,
  publishSkyfieldAlmanac,
  subscribeSkyfieldEvents,
} from "../use-skyfield-overrides/skyfield-store.utilities";
import { useSkyfieldOverrides } from "../use-skyfield-overrides/use-skyfield-overrides";
import { listTargetBodySlugs } from "../use-skyfield-target/skyfield-framing.utilities";
import { parseSkyfieldTarget } from "../use-skyfield-target/skyfield-target.utilities";

import {
  carrySkyfield,
  drainSkyfieldQueue,
  enqueueLookaheadKeyframes,
  enqueuePrimarySkyfieldRequest,
  keepSkyfield,
} from "./skyfield-queue.utilities";
import {
  CONSTELLATION_WORDS,
  CONSTELLATIONS,
  DEFAULT_OBSERVER,
  DEFAULT_OPTIONS,
  MINIMUM_BOTTOM_ALTITUDE_DEGREES,
  POLE_MARGIN_DEGREES,
} from "./skyfield.constants";

import type { SkyfieldInput } from "../../../../graphql/generated/operations";
import type { EventFilterQuery } from "../../../query-bar/components/filter-strip/hooks/use-filter-query/event-filters.types";
import type { SkyfieldAlmanacSnapshot } from "./skyfield.types";
import type {
  SkyfieldCommitted,
  SkyfieldOptions,
  SkyfieldOverrides,
  SkyfieldRequestState,
  UseSkyfieldResult,
} from "./use-skyfield.types";

// 🧩 Hook

/**
 * Asks the API for the sky behind the page, keeping the last one, in either layout, until the next arrives.
 */
export function useSkyfield(): UseSkyfieldResult {
  // 🪝 Hooks
  const { normalizeConstellationName } = useConstellationName();
  const { readSkyfieldOverrides } = useSkyfieldOverrides();
  const options = useRouterState({
    select: (state: {
      location: { search: Readonly<Record<string, unknown>> };
    }) =>
      toSkyfieldOptions(
        readSkyfieldOverrides(state.location.search),
        state.location.search,
      ),
    structuralSharing: true,
  });
  const playback = useSyncExternalStore(
    subscribeSkyfieldPlayback,
    getSkyfieldPlayback,
    getEmptySkyfieldPlayback,
  );
  const calendarEvents = useSyncExternalStore(
    subscribeSkyfieldEvents,
    getSkyfieldEvents,
    getEmptySkyfieldEvents,
  );
  const [lastSky, commitSky] = useReducer(keepSkyfield, null);
  const requestState = useReference<SkyfieldRequestState>({
    baseKey: "",
    generation: 0,
    inFlight: false,
    lastCommittedTime: undefined,
    mounted: true,
    queue: [],
    warned: new Set<string>(),
  });

  // 🏗 Setup
  const hidden =
    !options.interactive && (options.off || options.latitudeDegrees <= 0);
  const { almanac, baseInput } = useMemo(() => {
    const nextAlmanac = options.interactive
      ? scanSkyfieldCalendarEvents(
          calendarEvents,
          resolveSkyfieldTimeMs(options.skyDate, playback.currentTimeMs),
          { filter: options.filter, focusBodySlugs: options.focusBodySlugs },
        )
      : undefined;

    return {
      almanac: nextAlmanac,
      baseInput: hidden ? undefined : toSkyfieldInput(options, nextAlmanac),
    };
  }, [calendarEvents, hidden, options, playback.currentTimeMs]);
  const sky = useMemo(
    () =>
      hidden || lastSky === null
        ? undefined
        : fitSkyfield(lastSky, options, playback.currentTimeMs),
    [hidden, lastSky, options, playback.currentTimeMs],
  );

  // 💪 Handlers

  // ♻️ Lifecycle
  useEffect(() => {
    const state = requestState.current;

    state.mounted = true;

    return () => {
      state.mounted = false;
      state.queue = [];
    };
  }, []);

  // Kept as the Skyfield layout draws it, so leaving early turns it to now again.
  useEffect(() => {
    if (sky?.interactive === true && sky !== lastSky) {
      commitSky(sky);
    }
  }, [commitSky, lastSky, sky]);

  // Publish active almanac overlays and fetch the drawn sky plus lookahead keyframes.
  useEffect(() => {
    if (almanac !== undefined) {
      publishSkyfieldAlmanac(almanac);
    }

    if (baseInput !== undefined) {
      enqueuePrimarySkyfieldRequest(requestState.current, {
        baseInput,
        includeDetails: options.interactive,
        playback,
      });

      if (
        options.interactive &&
        playback.playing &&
        playback.rangeStartMs > 0
      ) {
        enqueueLookaheadKeyframes(requestState.current, baseInput, playback);
      }

      void drainSkyfieldQueue(requestState.current, commitSky);
    }
  }, [almanac, baseInput, commitSky, options.interactive, playback]);

  // Warn once of each thing about the link that cannot be drawn as asked.
  useEffect(() => {
    const { warned } = requestState.current;

    for (const message of describeSkyfieldProblems(
      options,
      normalizeConstellationName,
    )) {
      if (!warned.has(message)) {
        warned.add(message);
        console.warn(message);
      }
    }
  }, [normalizeConstellationName, options]);

  // 🎁 Result
  return { options, sky };
}

// 🔏 Private Functions

/** What the link asks for that cannot be drawn: unread keys, unknown figures, and a view so tall the pole would show. */
function describeSkyfieldProblems(
  options: Readonly<SkyfieldOptions>,
  normalizeConstellationName: (name: string) => string,
): string[] {
  const problems = [
    ...options.rejectedKeys.map(
      (key) => `The skyfield ignored ${key}, whose value does not parse`,
    ),
    ...findUnknownConstellationNames(
      options.constellations,
      normalizeConstellationName,
    ).map((name) => `The skyfield has no constellation named ${name}`),
  ];
  const limit = Math.max(
    2,
    options.latitudeDegrees -
      Math.max(MINIMUM_BOTTOM_ALTITUDE_DEGREES, options.bottomAltitudeDegrees) -
      POLE_MARGIN_DEGREES,
  );

  // A cut of the margin alone is what every view of the pole has.
  if (
    !options.interactive &&
    !options.off &&
    options.latitudeDegrees > 0 &&
    Math.min(90, options.verticalFieldOfViewDegrees) - limit >
      POLE_MARGIN_DEGREES
  ) {
    problems.push(
      `The skyfield's field of view was reduced to ${limit.toFixed(1)} degrees to keep the pole off screen`,
    );
  }

  return problems;
}

/**
 * The names a link asks for that are neither `all`, `zodiac`, nor the name of
 * a constellation with a figure.
 */
function findUnknownConstellationNames(
  names: readonly string[],
  normalizeConstellationName: (name: string) => string,
): string[] {
  const known = new Set<string>(CONSTELLATION_WORDS);

  for (const constellation of CONSTELLATIONS) {
    known.add(normalizeConstellationName(constellation.name));
  }

  return names.filter((name) => !known.has(name));
}

/** The last sky as the open layout draws it: its own as it is, the other's carried over at the angle of now. */
function fitSkyfield(
  lastSky: SkyfieldCommitted,
  options: Readonly<SkyfieldOptions>,
  playbackTimeMs: number,
): SkyfieldCommitted {
  if (lastSky.interactive === options.interactive) {
    return lastSky;
  }

  const timeMs = resolveSkyfieldTimeMs(
    options.skyDate,
    options.interactive ? playbackTimeMs : undefined,
  );

  return carrySkyfield(
    lastSky,
    computeSiderealDegrees(timeMs, options.longitudeDegrees),
  );
}

/**
 * Whether a router search value is an `EventFilterQuery` group node.
 */
function isEventFilterQuery(value: unknown): value is EventFilterQuery {
  return (
    typeof value === "object" &&
    value !== null &&
    "type" in value &&
    value.type === "group" &&
    "rules" in value &&
    Array.isArray(value.rules)
  );
}

/** Resolves the active timestamp in milliseconds for scanning loaded `calendarEvents`. */
function resolveSkyfieldTimeMs(
  skyDate: string | undefined,
  playbackTimeMs: number | undefined,
): number {
  if (playbackTimeMs !== undefined && playbackTimeMs > 0) {
    return playbackTimeMs;
  }

  return skyDate === undefined
    ? Date.now()
    : Date.parse(`${skyDate}T00:00:00.000Z`);
}

/** The part of the options the API answers; the rest only changes the drawing. */
function toSkyfieldInput(
  options: Readonly<SkyfieldOptions>,
  almanac: Readonly<SkyfieldAlmanacSnapshot> | undefined,
): SkyfieldInput {
  return {
    constellations:
      options.constellations.length === 0
        ? ["none"]
        : [...options.constellations],
    faintestMagnitude: options.faintestMagnitude,
    longitudeDegrees: options.longitudeDegrees,
    showStars: options.stars,
    ...(almanac && {
      bodies: almanac.bodies.length === 0 ? ["none"] : [...almanac.bodies],
      signPie: options.signPie,
      signs: almanac.signs.length === 0 ? ["none"] : [...almanac.signs],
      ...(almanac.wheel.length > 0 && { wheel: [...almanac.wheel] }),
    }),
    ...(options.skyDate !== undefined && {
      time: `${options.skyDate}T00:00:00.000Z`,
    }),
  };
}

/**
 * The link's settings but its opacities, which the page applies, so an opacity change leaves the sky as it is.
 */
function toSkyfieldOptions(
  overrides: SkyfieldOverrides,
  search: Readonly<Record<string, unknown>>,
): SkyfieldOptions {
  const {
    constellationCards: _constellationCards,
    skyOpacity: _sky,
    starCards: _starCards,
    ...options
  } = overrides;

  // In the Skyfield layout the camera alone reads pan, zoom and longitude, so moving it changes no option.
  if (parseLayoutName(search["layout"]) === "skyfield") {
    const rawDate = search["layout.date"];
    const skyDate =
      typeof rawDate === "string" && /^\d{4}-\d{2}-\d{2}$/u.test(rawDate)
        ? rawDate
        : undefined;
    const filter = isEventFilterQuery(search["filter"])
      ? search["filter"]
      : undefined;

    return {
      ...options,
      bottomAltitudeDegrees: DEFAULT_OPTIONS.bottomAltitudeDegrees,
      debug: false,
      filter,
      focusBodySlugs: listTargetBodySlugs(
        parseSkyfieldTarget(search["skyfield.focus"]),
      ),
      interactive: true,
      latitudeDegrees: DEFAULT_OBSERVER.latitudeDegrees,
      longitudeDegrees: DEFAULT_OBSERVER.longitudeDegrees,
      pixelsPerSecond: DEFAULT_OPTIONS.pixelsPerSecond,
      skyDate,
      verticalFieldOfViewDegrees: DEFAULT_OPTIONS.verticalFieldOfViewDegrees,
    };
  }

  return { ...options, interactive: false, signPie: false };
}

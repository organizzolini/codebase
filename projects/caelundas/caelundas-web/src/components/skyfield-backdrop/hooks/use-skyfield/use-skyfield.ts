import { useRouterState } from "@tanstack/react-router";
import {
  useEffect,
  useMemo,
  useRef as useReference,
  useState,
  useSyncExternalStore,
} from "react";

import { parseLayoutName } from "../../../query-bar/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities";
import { useConstellationName } from "../use-constellation-name/use-constellation-name";
import { useSkyfieldOverrides } from "../use-skyfield-overrides/use-skyfield-overrides";

import { useWindowSize } from "./hooks/use-window-size/use-window-size";
import {
  getEmptySkyfieldFacets,
  getSkyfieldFacets,
  resolveSkyfieldFilterSelections,
  subscribeSkyfieldFacets,
} from "./skyfield-details.utilities";
import {
  drainSkyfieldQueue,
  enqueueLookaheadKeyframes,
  enqueuePrimarySkyfieldRequest,
  getEmptySkyfieldPlayback,
  getSkyfieldPlayback,
  subscribeSkyfieldPlayback,
} from "./skyfield-playback.utilities";
import {
  CONSTELLATION_WORDS,
  CONSTELLATIONS,
  DEFAULT_OBSERVER,
  DEFAULT_OPTIONS,
  MINIMUM_BOTTOM_ALTITUDE_DEGREES,
  POLE_MARGIN_DEGREES,
  REDUCED_MOTION_QUERY,
} from "./skyfield.constants";

import type {
  FacetFieldsFragment,
  SkyfieldInput,
  SkyfieldMeasurementsFieldsFragment,
  SkyfieldQuery,
} from "../../../../graphql/generated/operations";
import type { EventFilterQuery } from "../../../query-bar/components/filter-strip/hooks/use-filter-query/event-filters.types";
import type { WindowSize } from "./hooks/use-window-size/use-window-size.types";
import type {
  SkyfieldDrawing,
  SkyfieldOverrides,
  SkyfieldRequestState,
  UseSkyfieldResult,
} from "./use-skyfield.types";

// 🧩 Hook

/**
 * Asks the API for the skyfield behind the page as an SVG, keeping the last one until the next arrives.
 */
export function useSkyfield(): UseSkyfieldResult {
  // 🪝 Hooks
  const { normalizeConstellationName } = useConstellationName();
  const { readSkyfieldOverrides } = useSkyfieldOverrides();
  const facets = useSyncExternalStore(
    subscribeSkyfieldFacets,
    getSkyfieldFacets,
    getEmptySkyfieldFacets,
  );
  const overrides = useRouterState({
    select: (state: {
      location: { search: Readonly<Record<string, unknown>> };
    }) =>
      toSkyfieldDrawing(
        readSkyfieldOverrides(state.location.search),
        state.location.search,
        facets,
      ),
    structuralSharing: true,
  });
  const playback = useSyncExternalStore(
    subscribeSkyfieldPlayback,
    getSkyfieldPlayback,
    getEmptySkyfieldPlayback,
  );
  const { size } = useWindowSize();
  const reducedMotion = useSyncExternalStore(
    subscribeToReducedMotion,
    isReducedMotion,
    () => false,
  );
  const [built, setBuilt] = useState<SkyfieldQuery["skyfield"]>();
  const requestState = useReference<SkyfieldRequestState>({
    baseKey: "",
    fetchedTimes: new Set<number>(),
    inFlight: false,
    lastCommittedTime: undefined,
    mounted: true,
    queue: [],
    warned: new Set<string>(),
  });

  // 🏗 Setup
  const hidden =
    (!overrides.paused && overrides.off) || overrides.latitudeDegrees <= 0;
  const baseInput = useMemo(
    () =>
      size === undefined || hidden
        ? undefined
        : toSkyfieldInput(overrides, {
            playbackTime: undefined,
            size,
            still: reducedMotion || overrides.paused,
          }),
    [hidden, overrides, reducedMotion, size],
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

  // Fetch the mounted SVG and pre-fetch lookahead playback keyframes without tearing down the DOM.
  useEffect(() => {
    if (baseInput !== undefined) {
      enqueuePrimarySkyfieldRequest(requestState.current, {
        baseInput,
        includeDetails: overrides.paused,
        playback,
      });

      if (overrides.paused && playback.playing && playback.rangeStartMs > 0) {
        enqueueLookaheadKeyframes(requestState.current, baseInput, playback);
      }

      void drainSkyfieldQueue(requestState.current, setBuilt);
    }
  }, [baseInput, overrides.paused, playback]);

  // Warn once for clamped fields of view, unreadable line keys, or unknown constellations.
  useEffect(() => {
    warnSkyfieldProblems(
      { built, overrides, warned: requestState.current.warned },
      normalizeConstellationName,
    );
  }, [built, normalizeConstellationName, overrides]);

  // 🎁 Result
  return { sky: hidden ? undefined : built?.svg };
}

// 🔏 Private Functions

/** Formats boolean flags for interactive skyfield queries. */
function buildSkyfieldFlags(
  overrides: SkyfieldDrawing,
): Partial<SkyfieldInput> {
  return {
    ...(overrides.paused ? { fullDome: true } : {}),
    ...(overrides.stars ? {} : { showStars: false }),
    ...(overrides.paused && overrides.signPie ? { signPie: true } : {}),
  };
}

/**
 * Formats optional interactive skyfield overlays (bodies, signs, aspects, pie divisions, time).
 */
function buildSkyfieldOverlays(
  overrides: SkyfieldDrawing,
  playbackTime: string | undefined,
): Partial<SkyfieldInput> {
  const aspects = formatOptionalSlugs(overrides.aspects, overrides.paused, [
    "major",
  ]);
  const bodies = formatOptionalSlugs(overrides.bodies, overrides.paused, [
    "all",
  ]);
  const signs = formatOptionalSlugs(overrides.signs, overrides.paused, ["all"]);
  const time =
    playbackTime ??
    (overrides.skyDate === undefined
      ? undefined
      : `${overrides.skyDate}T00:00:00.000Z`);

  return {
    ...buildSkyfieldFlags(overrides),
    ...(aspects === undefined ? {} : { aspects }),
    ...(bodies === undefined ? {} : { bodies }),
    ...(signs === undefined ? {} : { signs }),
    ...(time === undefined ? {} : { time }),
  };
}

/**
 * What to warn of once about a link: each `skyfield.line*` key it ignored, then
 * each constellation it names that has no figure.
 */
function describeSkyfieldProblems(
  rejectedKeys: readonly string[],
  unknownNames: readonly string[],
): string[] {
  return [
    ...rejectedKeys.map(
      (key) => `The skyfield ignored ${key}, whose value does not parse`,
    ),
    ...unknownNames.map(
      (name) => `The skyfield has no constellation named ${name}`,
    ),
  ];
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

/** Formats an optional slug list, using `["none"]` when explicitly empty. */
function formatOptionalSlugs(
  selected: readonly string[] | undefined,
  paused: boolean,
  defaultWhenPaused: readonly string[],
): string[] | undefined {
  const resolved = selected ?? (paused ? defaultWhenPaused : undefined);

  if (resolved === undefined) {
    return undefined;
  }

  return resolved.length === 0 ? ["none"] : [...resolved];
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

/**
 * Whether the window cut the field of view by more than the pole's margin, which is worth saying.
 */
function isFieldOfViewCut(
  measurements: Readonly<
    Pick<
      SkyfieldMeasurementsFieldsFragment,
      "fieldOfViewClamped" | "fieldOfViewLimitDegrees"
    >
  >,
  requestedDegrees: number,
): boolean {
  return (
    measurements.fieldOfViewClamped &&
    requestedDegrees - measurements.fieldOfViewLimitDegrees >
      POLE_MARGIN_DEGREES
  );
}

/**
 * Whether the page asks for reduced motion.
 */
function isReducedMotion(): boolean {
  return globalThis.matchMedia(REDUCED_MOTION_QUERY).matches;
}

/**
 * Calls back when the preference changes, in the shape
 * `useSyncExternalStore` subscribes with, returning how to stop.
 */
function subscribeToReducedMotion(onChange: () => void): () => void {
  const list = globalThis.matchMedia(REDUCED_MOTION_QUERY);

  list.addEventListener("change", onChange);

  return () => {
    list.removeEventListener("change", onChange);
  };
}

/**
 * The link's settings but its opacities, which the page applies, so an opacity change leaves the sky as it is.
 */
function toSkyfieldDrawing(
  overrides: SkyfieldOverrides,
  search: Readonly<Record<string, unknown>>,
  facets: readonly FacetFieldsFragment[],
): SkyfieldDrawing {
  const {
    constellationCards: _constellationCards,
    skyOpacity: _sky,
    starCards: _starCards,
    ...drawing
  } = overrides;
  const paused = parseLayoutName(search["layout"]) === "skyfield";

  // In full-dome Skyfield layout, pan/zoom/longitude are animated client-side without re-fetching the SVG.
  if (paused) {
    const rawDate = search["layout.date"];
    const skyDate =
      typeof rawDate === "string" && /^\d{4}-\d{2}-\d{2}$/u.test(rawDate)
        ? rawDate
        : undefined;
    const filter = isEventFilterQuery(search["filter"])
      ? search["filter"]
      : undefined;
    const { aspects, bodies, signs } = resolveSkyfieldFilterSelections(
      filter,
      facets,
    );

    return {
      ...drawing,
      aspects,
      bodies,
      bottomAltitudeDegrees: DEFAULT_OPTIONS.bottomAltitudeDegrees,
      latitudeDegrees: DEFAULT_OBSERVER.latitudeDegrees,
      longitudeDegrees: DEFAULT_OBSERVER.longitudeDegrees,
      off: false,
      paused: true,
      pixelsPerSecond: DEFAULT_OPTIONS.pixelsPerSecond,
      signs,
      skyDate,
      verticalFieldOfViewDegrees: DEFAULT_OPTIONS.verticalFieldOfViewDegrees,
    };
  }

  return { ...drawing, paused: false };
}

/**
 * Writes the backdrop's settings as the API's skyfield input; no figure is `none`, and the moment is left out for now.
 */
function toSkyfieldInput(
  overrides: SkyfieldDrawing,
  view: Readonly<{
    playbackTime: string | undefined;
    size: WindowSize;
    still: boolean;
  }>,
): SkyfieldInput {
  const bottomAltitudeDegrees = Math.min(
    89,
    Math.max(MINIMUM_BOTTOM_ALTITUDE_DEGREES, overrides.bottomAltitudeDegrees),
  );
  const verticalFieldOfViewDegrees = Math.min(
    90,
    Math.max(2, overrides.verticalFieldOfViewDegrees),
  );

  return {
    ...buildSkyfieldOverlays(overrides, view.playbackTime),
    backgroundBottomColor: overrides.backgroundBottomColor,
    backgroundTopColor: overrides.backgroundTopColor,
    bottomAltitudeDegrees,
    constellations:
      overrides.constellations.length === 0
        ? ["none"]
        : [...overrides.constellations],
    debug: overrides.debug,
    ecliptic: overrides.ecliptic,
    eclipticColor: overrides.eclipticColor,
    eclipticOpacity: overrides.eclipticOpacity,
    eclipticWidth: overrides.eclipticWidth,
    faintestMagnitude: overrides.faintestMagnitude,
    height: Math.round(view.size.height),
    latitudeDegrees: overrides.latitudeDegrees,
    lineColor: overrides.lineColor,
    lineOpacity: overrides.lineOpacity,
    lineWidth: overrides.lineWidth,
    longitudeDegrees: overrides.longitudeDegrees,
    pixelsPerSecond: overrides.pixelsPerSecond,
    starScale: overrides.starScale,
    still: view.still,
    verticalFieldOfViewDegrees,
    width: Math.round(view.size.width),
  };
}

/** Logs each skyfield field-of-view clamp or link problem at most once. */
function warnSkyfieldProblems(
  context: Readonly<{
    built: SkyfieldQuery["skyfield"] | undefined;
    overrides: SkyfieldDrawing;
    warned: Set<string>;
  }>,
  normalizeConstellationName: (name: string) => string,
): void {
  const { built, overrides, warned } = context;

  if (
    built !== undefined &&
    isFieldOfViewCut(built.measurements, overrides.verticalFieldOfViewDegrees)
  ) {
    console.warn(
      `The skyfield's field of view was reduced to ${built.measurements.fieldOfViewLimitDegrees.toFixed(1)} degrees to keep the pole off screen`,
    );
  }

  for (const message of describeSkyfieldProblems(
    overrides.rejectedKeys,
    findUnknownConstellationNames(
      overrides.constellations,
      normalizeConstellationName,
    ),
  )) {
    if (!warned.has(message)) {
      warned.add(message);
      console.warn(message);
    }
  }
}

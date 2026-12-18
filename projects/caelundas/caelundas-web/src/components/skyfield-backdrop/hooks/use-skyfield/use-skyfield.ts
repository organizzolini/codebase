import { useRouterState } from "@tanstack/react-router";
import {
  useEffect,
  useMemo,
  useRef as useReference,
  useState,
  useSyncExternalStore,
} from "react";

import { SkyfieldDocument } from "../../../../graphql/generated/operations";
import { queryApi } from "../../../layout-groups-provider/hooks/use-group-levels/events-api.utilities";
import { parseLayoutName } from "../../../query-bar/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities";
import { useConstellationName } from "../use-constellation-name/use-constellation-name";
import { useSkyfieldOverrides } from "../use-skyfield-overrides/use-skyfield-overrides";

import { useWindowSize } from "./hooks/use-window-size/use-window-size";
import { publishSkyfieldDetails } from "./skyfield-details.utilities";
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
  SkyfieldInput,
  SkyfieldMeasurementsFieldsFragment,
  SkyfieldQuery,
} from "../../../../graphql/generated/operations";
import type { WindowSize } from "./hooks/use-window-size/use-window-size.types";
import type {
  SkyfieldDrawing,
  SkyfieldOverrides,
  UseSkyfieldResult,
} from "./use-skyfield.types";

// 🧩 Hook

/**
 * Asks the API for the skyfield behind the page as an SVG, keeping the last one until the next arrives.
 */
export function useSkyfield(): UseSkyfieldResult {
  // 🪝 Hooks
  // The router's state and not a match's search, since the root shell that
  // mounts the backdrop is rendered outside every match.
  // Without the opacities, which the page applies, so moving one does not
  // ask the API for the same sky again.
  const { normalizeConstellationName } = useConstellationName();
  const { readSkyfieldOverrides } = useSkyfieldOverrides();
  const overrides = useRouterState({
    select: (state: {
      location: { search: Readonly<Record<string, unknown>> };
    }) =>
      toSkyfieldDrawing(
        readSkyfieldOverrides(state.location.search),
        state.location.search,
      ),
    structuralSharing: true,
  });
  const { size } = useWindowSize();
  const reducedMotion = useSyncExternalStore(
    subscribeToReducedMotion,
    isReducedMotion,
    () => false,
  );
  const [built, setBuilt] = useState<SkyfieldQuery["skyfield"]>();
  const warned = useReference(new Set<string>());

  // 🏗 Setup
  const hidden =
    (!overrides.paused && overrides.off) || overrides.latitudeDegrees <= 0;
  const input = useMemo(
    () =>
      size === undefined || hidden
        ? undefined
        : toSkyfieldInput(overrides, {
            size,
            still: reducedMotion || overrides.paused,
          }),
    [hidden, overrides, reducedMotion, size],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // The sky for each input the page settles on, the latest answer winning.
  useEffect(() => {
    let mounted = true;

    if (input !== undefined) {
      queryApi(SkyfieldDocument, {
        ...(overrides.paused ? { includeDetails: true } : {}),
        input,
      })
        .then(({ skyfield }) => {
          if (mounted) {
            setBuilt(skyfield);

            if (
              skyfield.bodies !== undefined ||
              skyfield.constellations !== undefined
            ) {
              publishSkyfieldDetails({
                bodies: skyfield.bodies ?? [],
                constellations: skyfield.constellations ?? [],
              });
            }
          }
        })
        .catch((error: unknown) => {
          console.error("The skyfield could not be loaded", error);
        });
    }

    return () => {
      mounted = false;
    };
  }, [input, overrides.paused]);

  // A field of view that would put the pole on screen is reduced, and says
  // so when the cut is more than the pole's own margin.
  useEffect(() => {
    if (
      built !== undefined &&
      isFieldOfViewCut(built.measurements, overrides.verticalFieldOfViewDegrees)
    ) {
      console.warn(
        `The skyfield's field of view was reduced to ${built.measurements.fieldOfViewLimitDegrees.toFixed(1)} degrees to keep the pole off screen`,
      );
    }
  }, [built, overrides.verticalFieldOfViewDegrees]);

  // A line style key the link gives a value it cannot read, and a
  // constellation it names that has no figure, are left out, and said so once.
  useEffect(() => {
    for (const message of describeSkyfieldProblems(
      overrides.rejectedKeys,
      findUnknownConstellationNames(
        overrides.constellations,
        normalizeConstellationName,
      ),
    )) {
      if (!warned.current.has(message)) {
        warned.current.add(message);
        console.warn(message);
      }
    }
  }, [overrides]);

  // 🎁 Result
  return { sky: hidden ? undefined : built?.svg };
}

// 🔏 Private Functions

/** Formats boolean/date flags for interactive skyfield queries. */
function buildSkyfieldFlags(
  overrides: SkyfieldDrawing,
): Partial<SkyfieldInput> {
  return {
    ...(overrides.paused ? { fullDome: true } : {}),
    ...(overrides.stars ? {} : { showStars: false }),
    ...(overrides.paused && overrides.signPie ? { signPie: true } : {}),
    ...(overrides.skyDate === undefined
      ? {}
      : { time: `${overrides.skyDate}T12:00:00.000Z` }),
  };
}

/**
 * Formats optional interactive skyfield overlays (bodies, signs, aspects, pie divisions, date).
 */
function buildSkyfieldOverlays(
  overrides: SkyfieldDrawing,
): Partial<SkyfieldInput> {
  const aspects = formatOptionalSlugs(overrides.aspects, overrides.paused, [
    "major",
  ]);
  const bodies = formatOptionalSlugs(overrides.bodies, overrides.paused, [
    "all",
  ]);
  const signs = formatOptionalSlugs(overrides.signs, overrides.paused, ["all"]);

  return {
    ...buildSkyfieldFlags(overrides),
    ...(aspects === undefined ? {} : { aspects }),
    ...(bodies === undefined ? {} : { bodies }),
    ...(signs === undefined ? {} : { signs }),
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

    return {
      ...drawing,
      bottomAltitudeDegrees: DEFAULT_OPTIONS.bottomAltitudeDegrees,
      latitudeDegrees: DEFAULT_OBSERVER.latitudeDegrees,
      longitudeDegrees: DEFAULT_OBSERVER.longitudeDegrees,
      off: false,
      paused: true,
      pixelsPerSecond: DEFAULT_OPTIONS.pixelsPerSecond,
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
  view: Readonly<{ size: WindowSize; still: boolean }>,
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
    ...buildSkyfieldOverlays(overrides),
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

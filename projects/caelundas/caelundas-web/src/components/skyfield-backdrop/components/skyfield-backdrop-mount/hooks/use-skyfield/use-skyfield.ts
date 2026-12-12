import { useRouterState } from "@tanstack/react-router";
import {
  useEffect,
  useMemo,
  useRef as useReference,
  useState,
  useSyncExternalStore,
} from "react";

import { SkyfieldDocument } from "../../../../../../graphql/generated/operations";
import { queryApi } from "../../../../../layouts/components/calendar-loader/components/events-api/events-api.utilities";
import { useSkyfieldOverrides } from "../use-skyfield-overrides/use-skyfield-overrides";

import { useConstellationName } from "./hooks/use-constellation-name/use-constellation-name";
import { useWindowSize } from "./hooks/use-window-size/use-window-size";
import {
  CONSTELLATION_WORDS,
  CONSTELLATIONS,
  POLE_MARGIN_DEGREES,
  REDUCED_MOTION_QUERY,
} from "./skyfield.constants";

import type {
  SkyfieldInput,
  SkyfieldMeasurementsFieldsFragment,
  SkyfieldQuery,
} from "../../../../../../graphql/generated/operations";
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
    }) => toSkyfieldDrawing(readSkyfieldOverrides(state.location.search)),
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
  const hidden = overrides.off || overrides.latitudeDegrees <= 0;
  const input = useMemo(
    () =>
      size === undefined || hidden
        ? undefined
        : toSkyfieldInput(overrides, { size, still: reducedMotion }),
    [hidden, overrides, reducedMotion, size],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // The sky for each input the page settles on, the latest answer winning.
  useEffect(() => {
    let mounted = true;

    if (input !== undefined) {
      queryApi(SkyfieldDocument, { input })
        .then(({ skyfield }) => {
          if (mounted) {
            setBuilt(skyfield);
          }
        })
        .catch((error: unknown) => {
          console.error("The skyfield could not be loaded", error);
        });
    }

    return () => {
      mounted = false;
    };
  }, [input]);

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
function toSkyfieldDrawing(overrides: SkyfieldOverrides): SkyfieldDrawing {
  const { skyOpacity: _sky, ...drawing } = overrides;

  return drawing;
}

/**
 * Writes the backdrop's settings as the API's skyfield input; no figure is `none`, and the moment is left out for now.
 */
function toSkyfieldInput(
  overrides: SkyfieldDrawing,
  view: Readonly<{ size: WindowSize; still: boolean }>,
): SkyfieldInput {
  return {
    backgroundBottomColor: overrides.backgroundBottomColor,
    backgroundTopColor: overrides.backgroundTopColor,
    bottomAltitudeDegrees: overrides.bottomAltitudeDegrees,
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
    verticalFieldOfViewDegrees: overrides.verticalFieldOfViewDegrees,
    width: Math.round(view.size.width),
  };
}

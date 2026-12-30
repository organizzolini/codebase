import { useRouterState } from "@tanstack/react-router";
import { useEffect, useRef as useReference } from "react";

import { readDates, readRules } from "@codebase/presentation";

import { filteringSchema } from "../../../../../query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas";
import {
  SKYFIELD_ALTITUDES,
  SKYFIELD_PROJECTION_FAMILIES,
} from "../../../../components/skyfield-canvas/hooks/use-skyfield-view/skyfield-projection.constants";
import { useConstellationName } from "../../../use-constellation-name/use-constellation-name";
import { useSkyfieldOverrides } from "../../../use-skyfield-overrides/use-skyfield-overrides";
import { useSkyfieldFraming } from "../../../use-skyfield-target/hooks/use-skyfield-framing/use-skyfield-framing";
import { parseSkyfieldTarget } from "../../../use-skyfield-target/skyfield-target.utilities";
import {
  CONSTELLATION_WORDS,
  CONSTELLATIONS,
  DEFAULT_OBSERVER,
  DEFAULT_OPTIONS,
  MINIMUM_BOTTOM_ALTITUDE_DEGREES,
  POLE_MARGIN_DEGREES,
} from "../../skyfield.constants";

import type { UseSkyfieldFramingResult } from "../../../use-skyfield-target/hooks/use-skyfield-framing/use-skyfield-framing.types";
import type {
  SkyfieldOptions,
  SkyfieldOverrides,
} from "../../use-skyfield.types";
import type { UseSkyfieldLinkResult } from "./use-skyfield-link.types";

// 🧩 Hook

/**
 * Reads how the link draws the sky, warning once of each thing it cannot.
 */
export function useSkyfieldLink(): UseSkyfieldLinkResult {
  // 🪝 Hooks
  const { normalizeConstellationName } = useConstellationName();
  const { readSkyfieldOverrides } = useSkyfieldOverrides();
  const { listTargetBodySlugs } = useSkyfieldFraming();
  const options = useRouterState({
    select: (state: {
      location: { search: Readonly<Record<string, unknown>> };
    }) =>
      toSkyfieldOptions(
        readSkyfieldOverrides(state.location.search),
        state.location.search,
        listTargetBodySlugs,
      ),
    structuralSharing: true,
  });
  const warnedReference = useReference(new Set<string>());

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle
  // Warn once of each thing about the link that cannot be drawn as asked.
  useEffect(() => {
    const warned = warnedReference.current;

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
  return { options };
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
  // The bottom edge stops where the map does, its lowest altitude.
  const bottomPolar = Math.min(
    90 - SKYFIELD_ALTITUDES[options.projection].minimum,
    Math.abs(options.latitudeDegrees) -
      Math.max(MINIMUM_BOTTOM_ALTITUDE_DEGREES, options.bottomAltitudeDegrees),
  );
  const limit = Math.max(2, bottomPolar - POLE_MARGIN_DEGREES);

  // A cut of the margin alone is what every view of the pole has.
  if (
    !options.interactive &&
    !options.off &&
    SKYFIELD_PROJECTION_FAMILIES[options.projection] === "polar" &&
    options.latitudeDegrees !== 0 &&
    Math.min(90, options.verticalFieldOfViewDegrees) - limit >
      POLE_MARGIN_DEGREES
  ) {
    problems.push(
      `The skyfield's field of view was reduced to ${limit.toFixed(1)} degrees, the most this map can show with the pole off screen`,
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

  const unknown: string[] = [];

  // A loop rather than a predicate keeps the call stacks shallow.
  for (const name of names) {
    if (!known.has(name)) {
      unknown.push(name);
    }
  }

  return unknown;
}

/**
 * The link's settings but its opacities, which the page applies, so an opacity change leaves the sky as it is.
 */
function toSkyfieldOptions(
  overrides: SkyfieldOverrides,
  search: Readonly<Record<string, unknown>>,
  listTargetBodySlugs: UseSkyfieldFramingResult["listTargetBodySlugs"],
): SkyfieldOptions {
  const {
    constellationCards: _constellationCards,
    skyOpacity: _sky,
    starCards: _starCards,
    ...options
  } = overrides;

  // In the Skyfield layout the camera alone reads pan, zoom and longitude, so moving it changes no option.
  if (search["layout"] === "skyfield") {
    const rules = filteringSchema.safeParse(search["filtering"]).data?.rules;
    const skyDate = readDates(rules)?.[0];
    const filter = readRules(rules);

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

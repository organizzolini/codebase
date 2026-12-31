import { useRouterState } from "@tanstack/react-router";
import { useEffect, useRef as useReference } from "react";

import { readDates, readRules } from "@codebase/presentation";

import { filteringSchema } from "../../../../../query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas";
import { layoutNameSchema } from "../../../../../query-bar/hooks/use-layout-parameters/layout-names.constants";
import { useConstellationName } from "../../../use-constellation-name/use-constellation-name";
import { useSkyfieldOverrides } from "../../../use-skyfield-overrides/use-skyfield-overrides";
import { useSkyfieldTargetLinks } from "../../../use-skyfield-target/hooks/use-skyfield-target-links/use-skyfield-target-links";
import { parseSkyfieldTarget } from "../../../use-skyfield-target/skyfield-target.utilities";
import {
  CONSTELLATION_WORDS,
  CONSTELLATIONS,
  DEFAULT_OBSERVER,
  DEFAULT_OPTIONS,
} from "../../skyfield.constants";

import { useSkyfieldPeriod } from "./hooks/use-skyfield-period/use-skyfield-period";

import type { UseSkyfieldTargetLinksResult } from "../../../use-skyfield-target/hooks/use-skyfield-target-links/use-skyfield-target-links.types";
import type {
  SkyfieldOptions,
  SkyfieldOverrides,
} from "../../use-skyfield.types";
import type { UseSkyfieldPeriodResult } from "./hooks/use-skyfield-period/use-skyfield-period.types";
import type { UseSkyfieldLinkResult } from "./use-skyfield-link.types";

// 🧩 Hook

/**
 * Reads how the link draws the sky, warning once of each thing it cannot.
 */
export function useSkyfieldLink(): UseSkyfieldLinkResult {
  // 🪝 Hooks
  const { normalizeConstellationName } = useConstellationName();
  const { readSkyfieldOverrides } = useSkyfieldOverrides();
  const { listTargetBodySlugs } = useSkyfieldTargetLinks();
  const { readSkyfieldPeriod } = useSkyfieldPeriod();
  const options = useRouterState({
    select: (state: {
      location: { search: Readonly<Record<string, unknown>> };
    }) =>
      toSkyfieldOptions(
        readSkyfieldOverrides(state.location.search),
        state.location.search,
        {
          listTargetBodySlugs,
          readSkyfieldPeriod,
        },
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

/** What the link asks for that cannot be drawn: unread keys and unknown figures. */
function describeSkyfieldProblems(
  options: Readonly<SkyfieldOptions>,
  normalizeConstellationName: (name: string) => string,
): string[] {
  return [
    ...options.rejectedKeys.map(
      (key) => `The skyfield ignored ${key}, whose value does not parse`,
    ),
    ...findUnknownConstellationNames(
      options.constellations,
      normalizeConstellationName,
    ).map((name) => `The skyfield has no constellation named ${name}`),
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
  {
    listTargetBodySlugs,
    readSkyfieldPeriod,
  }: Readonly<
    Pick<UseSkyfieldTargetLinksResult, "listTargetBodySlugs"> &
      UseSkyfieldPeriodResult
  >,
): SkyfieldOptions {
  const {
    constellationCards: _constellationCards,
    skyOpacity: _sky,
    starCards: _starCards,
    ...options
  } = overrides;

  const { filtering, layout } = search;
  const rules = filteringSchema.safeParse(filtering).data?.rules;
  const dates = readDates(rules);
  const filter = readRules(rules);

  // In the Skyfield layout the camera alone reads pan, zoom and longitude, so moving it changes no option.
  if (layout === "skyfield") {
    return {
      ...options,
      bottomAltitudeDegrees: DEFAULT_OPTIONS.bottomAltitudeDegrees,
      debug: false,
      filter,
      focusBodySlugs: listTargetBodySlugs(
        parseSkyfieldTarget(search["skyfield.focus"]),
      ),
      interactive: true,
      longitudeDegrees: DEFAULT_OBSERVER.longitudeDegrees,
      pixelsPerSecond: DEFAULT_OPTIONS.pixelsPerSecond,
      skyDate: dates?.[0],
      verticalFieldOfViewDegrees: DEFAULT_OPTIONS.verticalFieldOfViewDegrees,
    };
  }

  return {
    ...options,
    ...readSkyfieldPeriod(dates, layoutNameSchema.safeParse(layout).data),
    filter,
    interactive: false,
  };
}

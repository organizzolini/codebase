import { useMemo } from "react";

import {
  listWideAlternatives,
  readFilterHints,
} from "../../../../../query-bar/query-string.utilities";
import { useSkyfieldPlayback } from "../../../../components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback";
import {
  SKYFIELD_BODY_CLASS_SLUGS,
  SKYFIELD_BODY_SLUGS,
  SKYFIELD_DOMAIN_BODY_SLUGS,
  SKYFIELD_YEAR_PATTERN,
  SKYFIELD_YEARLY_HINT_PATTERNS,
  ZODIAC_SIGN_SLUGS,
} from "../../../../components/layout-skyfield/layout-skyfield.constants";

import { useSkyfieldAlmanacRecords } from "./hooks/use-skyfield-almanac-records/use-skyfield-almanac-records";

import type { CalendarEventRecord } from "../../../../../calendar-frame/events-api.types";
import type {
  SkyfieldAlmanacScanOptions,
  SkyfieldAlmanacScanState,
  SkyfieldAlmanacSnapshot,
} from "../../skyfield.types";
import type {
  ScanTools,
  UseSkyfieldAlmanacResult,
} from "./use-skyfield-almanac.types";
import type { QueryFilterRule } from "@codebase/presentation";

// 🧩 Hook

/**
 * Scans calendar events for what the sky plots and overlays.
 */
export function useSkyfieldAlmanac(): UseSkyfieldAlmanacResult {
  // 🪝 Hooks
  const { isEventActiveAt } = useSkyfieldPlayback();
  const {
    addAllowedBodySlugs,
    recordAspectChords,
    recordBodyEvents,
    recordLuminaryEvents,
    recordSignAndWheelAttributes,
  } = useSkyfieldAlmanacRecords();

  // 🏗 Setup

  // 💪 Handlers
  const scanSkyfieldCalendarEvents = useMemo(
    () =>
      createScanner({
        addAllowedBodySlugs,
        isEventActiveAt,
        recordAspectChords,
        recordBodyEvents,
        recordLuminaryEvents,
        recordSignAndWheelAttributes,
      }),
    [
      addAllowedBodySlugs,
      isEventActiveAt,
      recordAspectChords,
      recordBodyEvents,
      recordLuminaryEvents,
      recordSignAndWheelAttributes,
    ],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    scanSkyfieldCalendarEvents,
  };
}

// 🔏 Private Functions

/** The scanner over one set of recorders. */
function createScanner(
  tools: Readonly<ScanTools>,
): UseSkyfieldAlmanacResult["scanSkyfieldCalendarEvents"] {
  return (events, timeMs, options) =>
    scanEvents(tools, { events, timeMs }, options);
}

/** Expands a body, or body type, class or polarity, attribute key into concrete skyfield body slugs. */
function expandBodyHint(target: Set<string>, key: string): void {
  const slug = key.startsWith("body-")
    ? key.slice("body-".length).replaceAll("-", "_")
    : "";
  const slugs =
    SKYFIELD_BODY_CLASS_SLUGS[key] ??
    (SKYFIELD_BODY_SLUGS.has(slug) ? [slug] : []);

  for (const item of slugs) {
    target.add(item);
  }
}

/** An event's skyfield body slugs, or nothing for a horizon or twilight event. */
function extractBodySlugs(
  event: Readonly<CalendarEventRecord>,
): string[] | undefined {
  if (
    event.attributes.some((attribute) =>
      /^(?:solar-day|lunar-day|twilight)-/u.test(attribute.id),
    )
  ) {
    return undefined;
  }

  const slugs = new Set<string>();

  // Only its bodies: an event also carries their types, which name every body of the type.
  for (const { id } of event.attributes) {
    // A body's own key: a class or type names a set of them.
    if (id.startsWith("body-") && SKYFIELD_BODY_CLASS_SLUGS[id] === undefined) {
      expandBodyHint(slugs, id);
    }
  }

  return [...slugs];
}

/** Collects filter hints, creates the mutable scan state, and seeds reference layers. */
function initializeScanState(
  filter?: readonly QueryFilterRule[],
): SkyfieldAlmanacScanState {
  const wide = listWideAlternatives(filter);
  const { excluded, included } = readFilterHints(filter, wide);
  const excludedBodySlugs = new Set<string>();
  const joinedIncluded = included.join(" ");
  const isAlmanac = filter === undefined || included.length === 0;
  const state: SkyfieldAlmanacScanState = {
    aspects: new Map(),
    bodyEvents: new Map(),
    bodySlugs: new Set(isAlmanac ? SKYFIELD_BODY_SLUGS : undefined),
    eclipses: [],
    excludedBodySlugs,
    hasExplicitBodyFilter: /(?:^| )body-/u.test(joinedIncluded),
    hasExplicitSignFilter:
      /(?:^| )(?:sign-(?!portion|division)|element-|modality-)/u.test(
        joinedIncluded,
      ),
    signSlugs: new Set(isAlmanac ? ZODIAC_SIGN_SLUGS : undefined),
    wheelTokens: new Set(isAlmanac ? ["quarters", "eighths", "helios"] : []),
  };

  for (const hint of excluded) {
    expandBodyHint(excludedBodySlugs, hint);
  }

  for (const hint of included) {
    seedDomainHint(state, hint);
    expandBodyHint(state.bodySlugs, hint);
    seedSignHint(state, hint);
  }

  for (const slug of excludedBodySlugs) {
    state.bodySlugs.delete(slug);
  }

  return state;
}

/** Extracts active celestial bodies, overlays, aspects, eclipses, signs, and wheel divisions from `calendarEvents`. */
function scanEvents(
  {
    addAllowedBodySlugs,
    isEventActiveAt,
    recordAspectChords,
    recordBodyEvents,
    recordLuminaryEvents,
    recordSignAndWheelAttributes,
  }: Readonly<ScanTools>,
  {
    events,
    timeMs,
  }: Readonly<{
    events: readonly CalendarEventRecord[];
    timeMs: number;
  }>,
  { filter, focusBodySlugs = [] }: Readonly<SkyfieldAlmanacScanOptions> = {},
): SkyfieldAlmanacSnapshot {
  const activeMs = timeMs > 0 ? timeMs : Date.now();
  const state = initializeScanState(filter);

  // Keep every non-daily body in the loaded window plotted continuously (including through solar conjunctions).
  for (const event of events) {
    const bodySlugs = extractBodySlugs(event);

    if (bodySlugs === undefined) {
      continue;
    }

    addAllowedBodySlugs(state, bodySlugs);

    if (isEventActiveAt(event, activeMs)) {
      recordBodyEvents(state, event, { activeMs, bodySlugs });
      recordLuminaryEvents(state, event);
      recordSignAndWheelAttributes(state, event);
      recordAspectChords(state, event, bodySlugs);
    }
  }

  // Last, so a body already plotted keeps its place and the request its key.
  addAllowedBodySlugs(state, focusBodySlugs);

  return {
    aspects: [...state.aspects.values()],
    bodies: [...state.bodySlugs],
    bodyEvents: state.bodyEvents,
    eclipses: state.eclipses,
    signs: [...state.signSlugs],
    wheel: [...state.wheelTokens],
  };
}

/** Seeds eclipse, lunar, synodic, or Wheel of the Year reference layers from a filter key. */
function seedDomainHint(state: SkyfieldAlmanacScanState, key: string): void {
  for (const [prefix, slugs] of SKYFIELD_DOMAIN_BODY_SLUGS) {
    if (key.startsWith(prefix)) {
      for (const slug of slugs) {
        state.bodySlugs.add(slug);
      }

      return;
    }
  }

  if (SKYFIELD_YEAR_PATTERN.test(key)) {
    state.bodySlugs.add("sun");
    state.wheelTokens.add("quarters");

    for (const [pattern, token] of SKYFIELD_YEARLY_HINT_PATTERNS) {
      if (pattern.test(key)) {
        state.wheelTokens.add(token);
      }
    }
  }
}

/** Seeds zodiac sign boundaries from a `sign-*` filter key. */
function seedSignHint(state: SkyfieldAlmanacScanState, key: string): void {
  const slug = key.startsWith("sign-") ? key.slice("sign-".length) : "";

  if (ZODIAC_SIGN_SLUGS.has(slug)) {
    state.signSlugs.add(slug);
  } else if (
    (key.startsWith("sign-portion") || key === "event-subtype-sign-transit") &&
    !state.hasExplicitSignFilter
  ) {
    for (const signSlug of ZODIAC_SIGN_SLUGS) {
      state.signSlugs.add(signSlug);
    }
  }
}

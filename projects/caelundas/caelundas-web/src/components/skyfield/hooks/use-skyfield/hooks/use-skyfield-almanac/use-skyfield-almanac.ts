import { useMemo } from "react";

import { NAMING_OPERATORS } from "../../../../../query-bar/query-string.constants";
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
import type { SkyfieldAlmanacScanState } from "../../skyfield.types";
import type {
  ScanRecords,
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
      eventScanner({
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

/** Extracts active celestial bodies, overlays, aspects, eclipses, signs, and wheel divisions from `calendarEvents`. */
function eventScanner({
  addAllowedBodySlugs,
  isEventActiveAt,
  recordAspectChords,
  recordBodyEvents,
  recordLuminaryEvents,
  recordSignAndWheelAttributes,
}: Readonly<ScanRecords>): UseSkyfieldAlmanacResult["scanSkyfieldCalendarEvents"] {
  return (events, timeMs, { filter, focusBodySlugs = [] } = {}) => {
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
  };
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
  const isAlmanac = included.length === 0;
  // Every link filters by Body, so a rule on it says nothing of the signs or the wheel.
  const { included: referenced } = readFilterHints(
    filter?.filter(({ field }) => field !== "body"),
    wide,
  );
  const state: SkyfieldAlmanacScanState = {
    aspects: new Map(),
    bodyEvents: new Map(),
    bodySlugs: new Set(isAlmanac ? SKYFIELD_BODY_SLUGS : undefined),
    eclipses: [],
    excludedBodySlugs,
    hasExplicitBodyFilter: /(?:^| )body-/u.test(joinedIncluded),
    hasExplicitSignFilter:
      /(?:^| )(?:sign-(?!portion)|element-|modality-)/u.test(joinedIncluded),
    signSlugs: new Set([
      ...(referenced.length === 0 ? ZODIAC_SIGN_SLUGS : []),
      ...listPortionSlugs(included, excluded),
    ]),
    wheelTokens: new Set(
      referenced.length === 0 ? ["quarters", "eighths", "helios"] : [],
    ),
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

/** The decans and halves a filter names and does not rule out, as the sky's `signs` spells them. */
function listPortionSlugs(
  included: readonly string[],
  excluded: readonly string[],
): string[] {
  return included
    .filter(
      (key) =>
        /^sign-portion-.+-(?:decan|half)$/u.test(key) &&
        !excluded.includes(key),
    )
    .map((key) => key.slice("sign-portion-".length).replaceAll("-", "_"));
}

/** The "or" names narrowing nothing: two fields, or a rule naming nothing the events have. */
function listWideAlternatives(
  filter: readonly QueryFilterRule[] = [],
): ReadonlySet<string> {
  const fields = new Map<string, string>();
  const wide = new Set<string>();

  for (const { either, field, negated, operator } of filter) {
    if (either === undefined) continue;

    const held = fields.get(either) ?? field;
    fields.set(either, held);

    if (held !== field || negated === true || !NAMING_OPERATORS.has(operator)) {
      wide.add(either);
    }
  }

  return wide;
}

/** The values a filter names, and those it rules out, any value's exceptions among them; a comparison names none. */
function readFilterHints(
  filter: readonly QueryFilterRule[] = [],
  wide: ReadonlySet<string | undefined>,
): { excluded: string[]; included: string[] } {
  const excluded: string[] = [];
  const included: string[] = [];

  for (const { either, negated, operator, values } of filter) {
    if (wide.has(either)) continue;

    if (negated === true) {
      if (operator === "IS") excluded.push(...values);
    } else if (operator === "ANY") {
      excluded.push(...values);
    } else if (NAMING_OPERATORS.has(operator)) {
      included.push(...values);
    }
  }

  return { excluded, included };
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
    (key.startsWith("sign-portion") || key === "event-type-sign") &&
    !state.hasExplicitSignFilter
  ) {
    for (const signSlug of ZODIAC_SIGN_SLUGS) {
      state.signSlugs.add(signSlug);
    }
  }
}

import { flattenFilterRules } from "@codebase/presentation";

import { isEventActiveAt } from "./hooks/use-skyfield-explorer/skyfield-playback.utilities";
import {
  SKYFIELD_ASPECT_STYLES,
  SKYFIELD_BODY_CLASS_SLUGS,
  SKYFIELD_BODY_EVENT_PREFIXES,
  SKYFIELD_BODY_SLUGS,
  SKYFIELD_DOMAIN_BODY_SLUGS,
  SKYFIELD_ECLIPSE_BODY_SLUGS,
  SKYFIELD_STAY_EVENT_PREFIXES,
  SKYFIELD_WHEEL_TAG_TOKENS,
  SKYFIELD_YEAR_PATTERN,
  SKYFIELD_YEARLY_HINT_PATTERNS,
  ZODIAC_SIGN_SLUGS,
} from "./layout-skyfield.constants";

import type { CalendarEventRecord } from "../../../calendar-frame/events-api.types";
import type { EventFilterQuery } from "../../../query-bar/components/filter-strip/hooks/use-filter-query/event-filters.types";
import type {
  SkyfieldAlmanacScanOptions,
  SkyfieldAlmanacScanState,
  SkyfieldAlmanacSnapshot,
  SkyfieldBodyEventDetail,
} from "../../hooks/use-skyfield/skyfield.types";

// 🌎 Public Functions

/** Extracts active celestial bodies, overlays, aspects, eclipses, signs, and wheel divisions from `calendarEvents`. */
export function scanSkyfieldCalendarEvents(
  events: readonly CalendarEventRecord[],
  timeMs: number,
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
      recordSignAndWheelTags(state, event);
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

// 🔏 Private Functions

/** Adds each slug to `state.bodySlugs` when allowed by active Body filters. */
function addAllowedBodySlugs(
  state: SkyfieldAlmanacScanState,
  slugs: readonly string[],
): void {
  if (!state.hasExplicitBodyFilter) {
    for (const slug of slugs) {
      if (!state.excludedBodySlugs.has(slug)) {
        state.bodySlugs.add(slug);
      }
    }
  }
}

/** Adds one body event summary without duplicating `(kind, slug)`. */
function attachBodyEvent(
  state: SkyfieldAlmanacScanState,
  bodySlug: string,
  detail: SkyfieldBodyEventDetail,
): void {
  if (
    state.excludedBodySlugs.has(bodySlug) ||
    (state.hasExplicitBodyFilter && !state.bodySlugs.has(bodySlug))
  ) {
    return;
  }

  const existing = state.bodyEvents.get(bodySlug) ?? [];

  for (const entry of existing) {
    if (entry.kind === detail.kind && entry.slug === detail.slug) {
      return;
    }
  }

  state.bodyEvents.set(bodySlug, [...existing, detail]);
  state.bodySlugs.add(bodySlug);
}

/** Separates positive and excluded (`is_none_of`) string tag keys from a filter. */
function collectFilterHints(filter?: Readonly<EventFilterQuery>): {
  excluded: string[];
  included: string[];
} {
  const excluded: string[] = [];
  const included: string[] = [];

  for (const rule of filter ? flattenFilterRules(filter) : []) {
    const target = rule.operator === "is_none_of" ? excluded : included;

    if (Array.isArray(rule.value)) {
      for (const value of rule.value) {
        if (typeof value === "string") {
          target.push(value);
        }
      }
    }
  }

  return { excluded, included };
}

/** Expands a body, or body type, class or polarity, tag key into concrete skyfield body slugs. */
function expandBodyHint(target: Set<string>, key: string): void {
  const slug = key.startsWith("body_")
    ? key.slice("body_".length).replaceAll("-", "_")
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
    event.tags.some((tag) => /^(?:solar-day|lunar-day|twilight)_/u.test(tag.id))
  ) {
    return undefined;
  }

  const slugs = new Set<string>();

  // Only its bodies: an event also carries their types, which name every body of the type.
  for (const { id } of event.tags) {
    if (id.startsWith("body_")) {
      expandBodyHint(slugs, id);
    }
  }

  return [...slugs];
}

/** Finds the first recognized simple aspect tag and style on an event. */
function findSimpleAspectStyle(
  tags: readonly { id: string }[],
):
  | undefined
  | { slug: string; style: (typeof SKYFIELD_ASPECT_STYLES)[string] } {
  for (const { id } of tags) {
    const slug = id.startsWith("simple-aspect_")
      ? id.slice("simple-aspect_".length)
      : "";
    const style = SKYFIELD_ASPECT_STYLES[slug];

    if (style !== undefined) {
      return { slug, style };
    }
  }

  return undefined;
}

/** Returns the first two body slugs when every body in the aspect is allowed. */
function getAllowedAspectPair(
  state: Readonly<SkyfieldAlmanacScanState>,
  bodySlugs: readonly string[],
): readonly [string, string] | undefined {
  const [bodyA, bodyB] = bodySlugs;

  if (bodyA === undefined || bodyB === undefined) {
    return undefined;
  }

  for (const slug of bodySlugs) {
    if (
      state.excludedBodySlugs.has(slug) ||
      (state.hasExplicitBodyFilter && !state.bodySlugs.has(slug))
    ) {
      return undefined;
    }
  }

  return [bodyA, bodyB];
}

/** Collects filter hints, creates the mutable scan state, and seeds reference layers. */
function initializeScanState(
  filter?: Readonly<EventFilterQuery>,
): SkyfieldAlmanacScanState {
  const { excluded, included } = collectFilterHints(filter);
  const excludedBodySlugs = new Set<string>();
  const joinedIncluded = included.join(" ");
  const isAlmanac = filter === undefined || included.length === 0;
  const state: SkyfieldAlmanacScanState = {
    aspects: new Map(),
    bodyEvents: new Map(),
    bodySlugs: new Set(isAlmanac ? SKYFIELD_BODY_SLUGS : undefined),
    eclipses: [],
    excludedBodySlugs,
    hasExplicitBodyFilter: /(?:^| )body(?:-type|-class|-polarity)?_/u.test(
      joinedIncluded,
    ),
    hasExplicitSignFilter:
      /(?:^| )(?:sign|element|modality|sign-polarity)_/u.test(joinedIncluded),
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

/** Records simple and compound aspect chords from one matched event. */
function recordAspectChords(
  state: SkyfieldAlmanacScanState,
  event: Readonly<CalendarEventRecord>,
  bodySlugs: readonly string[],
): void {
  const pair = getAllowedAspectPair(state, bodySlugs);

  if (pair === undefined) {
    return;
  }

  const compoundTag = event.tags.find(({ id }) =>
    id.startsWith("compound-aspect_"),
  );

  if (compoundTag !== undefined) {
    recordCompoundAspectChords(state, event, { bodySlugs, compoundTag });

    return;
  }

  const [bodyA, bodyB] = pair;
  const found = findSimpleAspectStyle(event.tags);

  if (found !== undefined) {
    const key = bodyA < bodyB ? `${bodyA}|${bodyB}` : `${bodyB}|${bodyA}`;

    if (!state.aspects.has(key)) {
      state.aspects.set(key, {
        ...found.style,
        bodyASlug: bodyA,
        bodyBSlug: bodyB,
        bodySlugs,
        eventId: event.id,
        slug: found.slug,
      });
    }
  }
}

/** Records planetary motion, synodic, and dignity overlays for one event. */
function recordBodyEvents(
  state: SkyfieldAlmanacScanState,
  event: Readonly<CalendarEventRecord>,
  {
    activeMs,
    bodySlugs,
  }: Readonly<{ activeMs: number; bodySlugs: readonly string[] }>,
): void {
  // A dignity holds for the stay in its sign, not the hours around an ingress.
  const prefixes =
    event.start.getTime() <= activeMs && activeMs < event.end.getTime()
      ? SKYFIELD_STAY_EVENT_PREFIXES
      : SKYFIELD_BODY_EVENT_PREFIXES;

  for (const { id } of event.tags) {
    for (const [prefix, kind] of prefixes) {
      if (id.startsWith(prefix)) {
        if (kind === "synodic") {
          addAllowedBodySlugs(state, ["sun"]);
        }

        for (const body of bodySlugs) {
          attachBodyEvent(state, body, {
            eventId: event.id,
            kind,
            name: event.name,
            slug: id.slice(prefix.length),
          });
        }
      }
    }
  }
}

/** Records a closed polygon of aspect chords for a compound configuration event. */
function recordCompoundAspectChords(
  state: SkyfieldAlmanacScanState,
  event: Readonly<CalendarEventRecord>,
  {
    bodySlugs,
    compoundTag,
  }: Readonly<{ bodySlugs: readonly string[]; compoundTag: { id: string } }>,
): void {
  const compoundSlug =
    compoundTag.id.split("_").at(-1)?.replaceAll("-", "_") ?? "compound";
  const edgeCount = bodySlugs.length === 2 ? 1 : bodySlugs.length;

  for (let index = 0; index < edgeCount; index += 1) {
    const bodyA = bodySlugs[index];
    const bodyB = bodySlugs[(index + 1) % bodySlugs.length];

    if (bodyA !== undefined && bodyB !== undefined) {
      state.aspects.set(
        bodyA < bodyB ? `${bodyA}|${bodyB}` : `${bodyB}|${bodyA}`,
        {
          bodyASlug: bodyA,
          bodyBSlug: bodyB,
          bodySlugs,
          color: "#c084fc",
          compoundSlug,
          eventId: event.id,
          glyph: "✦",
          group: "compound",
          name: event.name,
          slug: compoundSlug,
        },
      );
    }
  }
}

/** Records a solar or lunar eclipse chord once per event. */
function recordEclipseTag(
  state: SkyfieldAlmanacScanState,
  event: Readonly<CalendarEventRecord>,
  kind: "lunar" | "solar",
): void {
  for (const existing of state.eclipses) {
    if (existing.eventId === event.id) {
      return;
    }
  }

  state.eclipses.push({
    color: kind === "solar" ? "#fbbf24" : "#f87171",
    eventId: event.id,
    glyph: kind === "solar" ? "☀︎" : "☾",
    kind,
    name: event.name,
  });
}

/** Records lunar phase/apsis, solar helios, and solar/lunar eclipse tags for one event. */
function recordLuminaryEvents(
  state: SkyfieldAlmanacScanState,
  event: Readonly<CalendarEventRecord>,
): void {
  for (const { id: tagId } of event.tags) {
    if (tagId.startsWith("moon-phase_")) {
      addAllowedBodySlugs(state, ["sun"]);
      attachBodyEvent(state, "moon", {
        eventId: event.id,
        kind: "lunar_phase",
        name: event.name,
        slug: tagId.slice("moon-phase_".length),
      });
    } else if (tagId.startsWith("lunar-apsis_")) {
      addAllowedBodySlugs(state, ["lunar_perigee", "lunar_apogee"]);
      attachBodyEvent(state, "moon", {
        eventId: event.id,
        kind: "lunar_apsis",
        name: event.name,
        slug: tagId.slice("lunar-apsis_".length),
      });
    } else if (tagId.startsWith("solar-apsis_")) {
      state.wheelTokens.add("helios");
      attachBodyEvent(state, "sun", {
        eventId: event.id,
        kind: "helios",
        name: event.name,
        slug: tagId.slice("solar-apsis_".length),
      });
    } else if (tagId === "eclipse_solar-eclipse") {
      addAllowedBodySlugs(state, SKYFIELD_ECLIPSE_BODY_SLUGS);
      recordEclipseTag(state, event, "solar");
    } else if (tagId === "eclipse_lunar-eclipse") {
      addAllowedBodySlugs(state, SKYFIELD_ECLIPSE_BODY_SLUGS);
      recordEclipseTag(state, event, "lunar");
    }
  }
}

/** Records zodiac signs, decans/halves, and Wheel of the Year tokens from one event. */
function recordSignAndWheelTags(
  state: SkyfieldAlmanacScanState,
  event: Readonly<CalendarEventRecord>,
): void {
  for (const { id } of event.tags) {
    if (id.startsWith("sign_")) {
      const slug = id.slice("sign_".length);

      if (ZODIAC_SIGN_SLUGS.has(slug)) {
        state.signSlugs.add(slug);
      }
    } else if (/^sign-portion_.*-decan$/u.test(id)) {
      state.signSlugs.add("decans");
    } else if (/^sign-portion_.*-half$/u.test(id)) {
      state.signSlugs.add("halves");
    } else if (SKYFIELD_YEAR_PATTERN.test(id)) {
      recordYearlyToken(state, id);
    }
  }
}

/** Applies one year tag key onto `state.wheelTokens`. */
function recordYearlyToken(
  state: SkyfieldAlmanacScanState,
  tagId: string,
): void {
  if (!state.hasExplicitBodyFilter && !state.excludedBodySlugs.has("sun")) {
    state.bodySlugs.add("sun");
  }
  state.wheelTokens.add("quarters");

  if (tagId.startsWith("season_")) {
    state.wheelTokens.add(tagId.slice("season_".length));
    state.wheelTokens.add("intervals");

    return;
  }

  for (const [prefix, tokens] of SKYFIELD_WHEEL_TAG_TOKENS) {
    if (tagId.startsWith(prefix)) {
      for (const token of tokens) {
        state.wheelTokens.add(token);
      }
    }
  }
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

/** Seeds zodiac sign boundaries from a `sign_*` filter key. */
function seedSignHint(state: SkyfieldAlmanacScanState, key: string): void {
  const slug = key.startsWith("sign_") ? key.slice("sign_".length) : "";

  if (ZODIAC_SIGN_SLUGS.has(slug)) {
    state.signSlugs.add(slug);
  } else if (
    (key.startsWith("sign-portion") || key === "event-type_sign-transit") &&
    !state.hasExplicitSignFilter
  ) {
    for (const signSlug of ZODIAC_SIGN_SLUGS) {
      state.signSlugs.add(signSlug);
    }
  }
}

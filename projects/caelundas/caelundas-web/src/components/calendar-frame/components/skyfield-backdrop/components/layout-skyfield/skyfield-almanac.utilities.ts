import { flattenFilterRules } from "@codebase/presentation";

import {
  SKYFIELD_ASPECT_STYLES,
  SKYFIELD_BODY_SLUGS,
  ZODIAC_SIGN_SLUGS,
} from "./layout-skyfield.constants";

import type { EventFilterQuery } from "../../../../../query-bar/components/filter-strip/hooks/use-filter-query/event-filters.types";
import type { CalendarEventRecord } from "../../../../events-api.types";
import type {
  SkyfieldAlmanacScanState,
  SkyfieldAlmanacSnapshot,
  SkyfieldBodyEventDetail,
} from "../../hooks/use-skyfield/skyfield.types";

// 🌎 Public Functions

/** Extracts active celestial bodies, overlays, aspects, eclipses, signs, and wheel divisions from `calendarEvents`. */
export function scanSkyfieldCalendarEvents(
  events: readonly CalendarEventRecord[],
  timeMs: number,
  filter?: Readonly<EventFilterQuery>,
): SkyfieldAlmanacSnapshot {
  const active = filterActiveCelestialEvents(events, timeMs);
  const state = initializeScanState(filter);

  for (const event of active) {
    const bodySlugs = extractBodySlugs(event);

    for (const slug of bodySlugs) {
      state.bodySlugs.add(slug);
    }

    recordBodyEvents(state, event, bodySlugs);
    recordLuminaryEvents(state, event);
    recordSignAndWheelTags(state, event);
    recordAspectChords(state, event, bodySlugs);
  }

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

/** Adds one body event summary without duplicating `(kind, slug)`. */
function attachBodyEvent(
  state: SkyfieldAlmanacScanState,
  bodySlug: string,
  detail: SkyfieldBodyEventDetail,
): void {
  const existing = state.bodyEvents.get(bodySlug) ?? [];

  for (const entry of existing) {
    if (entry.kind === detail.kind && entry.slug === detail.slug) {
      return;
    }
  }

  state.bodyEvents.set(bodySlug, [...existing, detail]);
  state.bodySlugs.add(bodySlug);
}

/** Collects string tag keys referenced inside a calendar `EventFilterQuery`. */
function collectFilterHints(filter?: Readonly<EventFilterQuery>): string[] {
  if (filter === undefined) {
    return [];
  }

  const hints: string[] = [];

  for (const rule of flattenFilterRules(filter)) {
    if (Array.isArray(rule.value)) {
      for (const value of rule.value) {
        if (typeof value === "string") {
          hints.push(value);
        }
      }
    }
  }

  return hints;
}

/** Extracts known skyfield body slugs from an event's `body_*` tags. */
function extractBodySlugs(event: Readonly<CalendarEventRecord>): string[] {
  const slugs = new Set<string>();

  for (const tag of event.tags) {
    if (!tag.id.startsWith("body_")) {
      continue;
    }

    const slug = tag.id.split("_").at(-1)?.replaceAll("-", "_") ?? "";

    if (SKYFIELD_BODY_SLUGS.has(slug)) {
      slugs.add(slug);
    }
  }

  return [...slugs];
}

/** Keeps non-daily `calendarEvents` active at `timeMs` (active spans + same-day peaks). */
function filterActiveCelestialEvents(
  events: readonly CalendarEventRecord[],
  timeMs: number,
): CalendarEventRecord[] {
  const activeMs = timeMs > 0 ? timeMs : Date.now();
  const result: CalendarEventRecord[] = [];

  for (const event of events) {
    if (isCelestialEventActive(event, activeMs)) {
      result.push(event);
    }
  }

  return result;
}

/** Finds the first recognized simple aspect tag and style on an event. */
function findSimpleAspectStyle(tags: readonly { id: string }[]):
  | undefined
  | {
      slug: string;
      style: (typeof SKYFIELD_ASPECT_STYLES)[string];
    } {
  for (const tag of tags) {
    if (!tag.id.startsWith("aspect_")) {
      continue;
    }

    const slug = tag.id.split("_").at(-1)?.replaceAll("-", "_") ?? "";
    const style = SKYFIELD_ASPECT_STYLES[slug];

    if (style !== undefined) {
      return { slug, style };
    }
  }

  return undefined;
}

/** Collects filter hints, creates the mutable scan state, and seeds reference layers. */
function initializeScanState(
  filter?: Readonly<EventFilterQuery>,
): SkyfieldAlmanacScanState {
  const filterHints = collectFilterHints(filter);
  const isAlmanac = filter === undefined || filterHints.length === 0;
  const state: SkyfieldAlmanacScanState = {
    aspects: new Map(),
    bodyEvents: new Map(),
    bodySlugs: new Set(isAlmanac ? SKYFIELD_BODY_SLUGS : undefined),
    eclipses: [],
    hasExplicitSignFilter:
      /(?:^| )sign_(?:zodiac|element|modality|polarity)_/u.test(
        filterHints.join(" "),
      ),
    signSlugs: new Set(isAlmanac ? ZODIAC_SIGN_SLUGS : undefined),
    wheelTokens: new Set(isAlmanac ? ["quarters", "eighths", "helios"] : []),
  };

  for (const hint of filterHints) {
    seedDomainHint(state, hint);
    seedBodyHint(state, hint);
    seedSignHint(state, hint);
  }

  return state;
}

/** Whether a single non-daily event is active at `activeMs`. */
function isCelestialEventActive(
  event: Readonly<CalendarEventRecord>,
  activeMs: number,
): boolean {
  for (const tag of event.tags) {
    if (tag.id.startsWith("daily_")) {
      return false;
    }
  }

  const startMs = event.start.getTime();
  const endMs = event.end.getTime();

  return endMs <= startMs
    ? Math.abs(startMs - activeMs) <= 12 * 3_600_000
    : startMs - 60_000 <= activeMs && endMs + 60_000 >= activeMs;
}

/** Records simple and compound aspect chords from one matched event. */
function recordAspectChords(
  state: SkyfieldAlmanacScanState,
  event: Readonly<CalendarEventRecord>,
  bodySlugs: readonly string[],
): void {
  if (bodySlugs.length < 2) {
    return;
  }

  const compoundTag = event.tags.find((tag) =>
    tag.id.startsWith("aspect_compound_"),
  );

  if (compoundTag !== undefined) {
    recordCompoundAspectChords(state, event, { bodySlugs, compoundTag });

    return;
  }

  const [bodyA, bodyB] = bodySlugs;
  const found = findSimpleAspectStyle(event.tags);

  if (found !== undefined && bodyA !== undefined && bodyB !== undefined) {
    recordSimpleAspectChord(state, event, { bodyA, bodyB, found });
  }
}

/** Records planetary motion, synodic, and dignity overlays for one event. */
function recordBodyEvents(
  state: SkyfieldAlmanacScanState,
  event: Readonly<CalendarEventRecord>,
  bodySlugs: readonly string[],
): void {
  for (const tag of event.tags) {
    if (tag.id.startsWith("planetary_direction_")) {
      const slug = tag.id.slice("planetary_direction_".length);

      for (const body of bodySlugs) {
        attachBodyEvent(state, body, {
          eventId: event.id,
          kind: "motion",
          name: event.name,
          slug,
        });
      }
    } else if (tag.id.startsWith("planetary_synodic_")) {
      const slug = tag.id.slice("planetary_synodic_".length);

      state.bodySlugs.add("sun");

      for (const body of bodySlugs) {
        attachBodyEvent(state, body, {
          eventId: event.id,
          kind: "synodic",
          name: event.name,
          slug,
        });
      }
    } else if (tag.id.startsWith("sign_dignity_")) {
      const slug = tag.id.slice("sign_dignity_".length);

      for (const body of bodySlugs) {
        attachBodyEvent(state, body, {
          eventId: event.id,
          kind: "dignity",
          name: event.name,
          slug,
        });
      }
    }
  }
}

/** Records a closed polygon of aspect chords for a compound configuration event. */
function recordCompoundAspectChords(
  state: SkyfieldAlmanacScanState,
  event: Readonly<CalendarEventRecord>,
  context: Readonly<{
    bodySlugs: readonly string[];
    compoundTag: { id: string };
  }>,
): void {
  const { bodySlugs, compoundTag } = context;
  const compoundSlug =
    compoundTag.id.split("_").at(-1)?.replaceAll("-", "_") ?? "compound";
  const edgeCount = bodySlugs.length === 2 ? 1 : bodySlugs.length;

  for (let index = 0; index < edgeCount; index += 1) {
    const bodyA = bodySlugs[index];
    const bodyB = bodySlugs[(index + 1) % bodySlugs.length];

    if (bodyA !== undefined && bodyB !== undefined) {
      const key = bodyA < bodyB ? `${bodyA}|${bodyB}` : `${bodyB}|${bodyA}`;

      state.aspects.set(key, {
        bodyASlug: bodyA,
        bodyBSlug: bodyB,
        color: "#c084fc",
        compoundSlug,
        eventId: event.id,
        glyph: "✦",
        group: "compound",
        name: event.name,
        slug: compoundSlug,
      });
    }
  }
}

/** Records a solar or lunar eclipse chord and adds the luminary-node bodies. */
function recordEclipseTag(
  state: SkyfieldAlmanacScanState,
  event: Readonly<CalendarEventRecord>,
  kind: "lunar" | "solar",
): void {
  for (const slug of ["sun", "moon", "north_lunar_node", "south_lunar_node"]) {
    state.bodySlugs.add(slug);
  }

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
  for (const tag of event.tags) {
    const tagId = tag.id;

    if (tagId.startsWith("lunar_phase_")) {
      state.bodySlugs.add("sun");
      attachBodyEvent(state, "moon", {
        eventId: event.id,
        kind: "lunar_phase",
        name: event.name,
        slug: tagId.slice("lunar_phase_".length),
      });
    } else if (tagId.startsWith("lunar_apsides_")) {
      state.bodySlugs.add("lunar_perigee");
      state.bodySlugs.add("lunar_apogee");
      attachBodyEvent(state, "moon", {
        eventId: event.id,
        kind: "lunar_apsis",
        name: event.name,
        slug: tagId.slice("lunar_apsides_".length),
      });
    } else if (tagId.startsWith("yearly_helios_")) {
      state.wheelTokens.add("helios");
      attachBodyEvent(state, "sun", {
        eventId: event.id,
        kind: "helios",
        name: event.name,
        slug: tagId.slice("yearly_helios_".length),
      });
    } else if (tagId.startsWith("eclipse_solar")) {
      recordEclipseTag(state, event, "solar");
    } else if (tagId.startsWith("eclipse_lunar")) {
      recordEclipseTag(state, event, "lunar");
    }
  }
}

/** Records zodiac signs, decans/halves, and Wheel of the Year tokens from one event. */
function recordSignAndWheelTags(
  state: SkyfieldAlmanacScanState,
  event: Readonly<CalendarEventRecord>,
): void {
  for (const tag of event.tags) {
    if (tag.id.startsWith("sign_zodiac_")) {
      const slug = tag.id.slice("sign_zodiac_".length);

      if (ZODIAC_SIGN_SLUGS.has(slug)) {
        state.signSlugs.add(slug);
      }
    } else if (tag.id.startsWith("sign_transit_decan")) {
      state.signSlugs.add("decans");
    } else if (tag.id.startsWith("sign_transit_half")) {
      state.signSlugs.add("halves");
    } else if (tag.id.startsWith("yearly_")) {
      recordYearlyToken(state, tag.id);
    }
  }
}

/** Records one simple 2-body aspect chord if not already recorded for that pair. */
function recordSimpleAspectChord(
  state: SkyfieldAlmanacScanState,
  event: Readonly<CalendarEventRecord>,
  context: Readonly<{
    bodyA: string;
    bodyB: string;
    found: {
      slug: string;
      style: (typeof SKYFIELD_ASPECT_STYLES)[string];
    };
  }>,
): void {
  const { bodyA, bodyB } = context;
  const key = bodyA < bodyB ? `${bodyA}|${bodyB}` : `${bodyB}|${bodyA}`;

  if (!state.aspects.has(key)) {
    state.aspects.set(key, {
      bodyASlug: bodyA,
      bodyBSlug: bodyB,
      color: context.found.style.color,
      eventId: event.id,
      glyph: context.found.style.glyph,
      group: context.found.style.group,
      name: context.found.style.name,
      slug: context.found.slug,
    });
  }
}

/** Applies one `yearly_*` tag key onto `state.wheelTokens`. */
function recordYearlyToken(
  state: SkyfieldAlmanacScanState,
  tagId: string,
): void {
  state.bodySlugs.add("sun");
  state.wheelTokens.add("quarters");

  if (tagId.startsWith("yearly_season_")) {
    state.wheelTokens.add(tagId.slice("yearly_season_".length));
    state.wheelTokens.add("intervals");
  } else if (tagId.startsWith("yearly_eighths")) {
    state.wheelTokens.add("eighths");
  } else if (tagId.startsWith("yearly_hexadecan")) {
    state.wheelTokens.add("eighths");
    state.wheelTokens.add("hexadecans");
  } else if (tagId.startsWith("yearly_interval")) {
    state.wheelTokens.add("eighths");
    state.wheelTokens.add("hexadecans");
    state.wheelTokens.add("intervals");
  }
}

/** Seeds an explicit body slug from a `body_*` filter key. */
function seedBodyHint(state: SkyfieldAlmanacScanState, key: string): void {
  if (!key.startsWith("body_")) {
    return;
  }

  const slug = key.split("_").at(-1)?.replaceAll("-", "_") ?? "";

  if (SKYFIELD_BODY_SLUGS.has(slug)) {
    state.bodySlugs.add(slug);
  }
}

/** Seeds eclipse, lunar, or Wheel of the Year reference layers from a filter key. */
function seedDomainHint(state: SkyfieldAlmanacScanState, key: string): void {
  if (key.startsWith("eclipse")) {
    for (const slug of [
      "sun",
      "moon",
      "north_lunar_node",
      "south_lunar_node",
    ]) {
      state.bodySlugs.add(slug);
    }
  } else if (key.startsWith("lunar")) {
    state.bodySlugs.add("sun");
    state.bodySlugs.add("moon");
  } else if (key.startsWith("yearly")) {
    state.bodySlugs.add("sun");
    state.wheelTokens.add("quarters");

    for (const [pattern, token] of [
      [/(?:eighths|interval)/u, "eighths"],
      [/(?:hexadecan|interval)/u, "hexadecans"],
      [/interval/u, "intervals"],
      [/helios/u, "helios"],
    ] as const) {
      if (pattern.test(key)) {
        state.wheelTokens.add(token);
      }
    }
  }
}

/** Seeds zodiac sign boundaries from a `sign_*` filter key. */
function seedSignHint(state: SkyfieldAlmanacScanState, key: string): void {
  if (key.startsWith("sign_zodiac_")) {
    const slug = key.slice("sign_zodiac_".length);

    if (ZODIAC_SIGN_SLUGS.has(slug)) {
      state.signSlugs.add(slug);
    }
  } else if (key.startsWith("sign_transit") && !state.hasExplicitSignFilter) {
    for (const slug of ZODIAC_SIGN_SLUGS) {
      state.signSlugs.add(slug);
    }
  }
}

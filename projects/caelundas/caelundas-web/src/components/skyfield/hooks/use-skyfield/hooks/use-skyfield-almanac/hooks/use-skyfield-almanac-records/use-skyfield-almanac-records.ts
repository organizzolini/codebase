import {
  SKYFIELD_ASPECT_STYLES,
  SKYFIELD_BODY_EVENT_PREFIXES,
  SKYFIELD_ECLIPSE_BODY_SLUGS,
  SKYFIELD_STAY_EVENT_PREFIXES,
  SKYFIELD_WHEEL_ATTRIBUTE_TOKENS,
  SKYFIELD_YEAR_PATTERN,
  ZODIAC_SIGN_SLUGS,
} from "../../../../../../components/layout-skyfield/layout-skyfield.constants";

import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";
import type {
  SkyfieldAlmanacScanState,
  SkyfieldBodyEventDetail,
} from "../../../../skyfield.types";
import type { UseSkyfieldAlmanacRecordsResult } from "./use-skyfield-almanac-records.types";

// 🧩 Hook

/**
 * Records what an active event adds to the sky's almanac.
 */
export function useSkyfieldAlmanacRecords(): UseSkyfieldAlmanacRecordsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    addAllowedBodySlugs,
    recordAspectChords,
    recordBodyEvents,
    recordLuminaryEvents,
    recordSignAndWheelAttributes,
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

/** Finds the first recognized simple aspect attribute and style on an event. */
function findSimpleAspectStyle(
  attributes: readonly { id: string }[],
):
  | undefined
  | { slug: string; style: (typeof SKYFIELD_ASPECT_STYLES)[string] } {
  for (const { id } of attributes) {
    const slug = id.startsWith("simple-aspect-")
      ? id.slice("simple-aspect-".length)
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

  const compound = event.attributes.find(({ id }) =>
    id.startsWith("compound-aspect-"),
  );

  if (compound !== undefined) {
    recordCompoundAspectChords(state, event, { bodySlugs, compound });

    return;
  }

  const [bodyA, bodyB] = pair;
  const found = findSimpleAspectStyle(event.attributes);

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
  for (const { kind, slug } of toBodyEvents(event, activeMs)) {
    if (kind === "synodic") {
      addAllowedBodySlugs(state, ["sun"]);
    }

    for (const body of bodySlugs) {
      attachBodyEvent(state, body, {
        eventId: event.id,
        kind,
        name: event.name,
        slug,
      });
    }
  }
}

/** Records a closed polygon of aspect chords for a compound configuration event. */
function recordCompoundAspectChords(
  state: SkyfieldAlmanacScanState,
  event: Readonly<CalendarEventRecord>,
  {
    bodySlugs,
    compound,
  }: Readonly<{ bodySlugs: readonly string[]; compound: { id: string } }>,
): void {
  const compoundSlug = compound.id
    .slice("compound-aspect-".length)
    .replaceAll("-", "_");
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
function recordEclipseAttribute(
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

/** Records lunar phase/apsis, solar helios, and solar/lunar eclipse attributes for one event. */
function recordLuminaryEvents(
  state: SkyfieldAlmanacScanState,
  event: Readonly<CalendarEventRecord>,
): void {
  for (const { id: attributeId } of event.attributes) {
    if (attributeId.startsWith("lunar-phase-")) {
      addAllowedBodySlugs(state, ["sun"]);
      attachBodyEvent(state, "moon", {
        eventId: event.id,
        kind: "lunar_phase",
        name: event.name,
        slug: attributeId.slice("lunar-phase-".length),
      });
    } else if (attributeId.startsWith("lunar-apsides-")) {
      addAllowedBodySlugs(state, ["lunar_perigee", "lunar_apogee"]);
      attachBodyEvent(state, "moon", {
        eventId: event.id,
        kind: "lunar_apsis",
        name: event.name,
        slug: attributeId.slice("lunar-apsides-".length),
      });
    } else if (attributeId.startsWith("solar-apsides-")) {
      state.wheelTokens.add("helios");
      attachBodyEvent(state, "sun", {
        eventId: event.id,
        kind: "helios",
        name: event.name,
        slug: attributeId.slice("solar-apsides-".length),
      });
    } else if (/^eclipse-type-.*-solar$/u.test(attributeId)) {
      addAllowedBodySlugs(state, SKYFIELD_ECLIPSE_BODY_SLUGS);
      recordEclipseAttribute(state, event, "solar");
    } else if (/^eclipse-type-.*-lunar$/u.test(attributeId)) {
      addAllowedBodySlugs(state, SKYFIELD_ECLIPSE_BODY_SLUGS);
      recordEclipseAttribute(state, event, "lunar");
    }
  }
}

/** Records zodiac signs, decans/halves, and Wheel of the Year tokens from one event. */
function recordSignAndWheelAttributes(
  state: SkyfieldAlmanacScanState,
  event: Readonly<CalendarEventRecord>,
): void {
  for (const { id } of event.attributes) {
    const sign = id.startsWith("sign-") ? id.slice("sign-".length) : "";

    if (ZODIAC_SIGN_SLUGS.has(sign)) {
      state.signSlugs.add(sign);
    } else if (/^sign-portion-.*-decan$/u.test(id)) {
      state.signSlugs.add("decans");
    } else if (/^sign-portion-.*-half$/u.test(id)) {
      state.signSlugs.add("halves");
    } else if (SKYFIELD_YEAR_PATTERN.test(id)) {
      recordYearlyToken(state, id);
    }
  }
}

/** Applies one year attribute key onto `state.wheelTokens`. */
function recordYearlyToken(
  state: SkyfieldAlmanacScanState,
  attributeId: string,
): void {
  if (!state.hasExplicitBodyFilter && !state.excludedBodySlugs.has("sun")) {
    state.bodySlugs.add("sun");
  }
  state.wheelTokens.add("quarters");

  if (attributeId.startsWith("season-")) {
    state.wheelTokens.add(attributeId.slice("season-".length));
    state.wheelTokens.add("intervals");

    return;
  }

  for (const [prefix, tokens] of SKYFIELD_WHEEL_ATTRIBUTE_TOKENS) {
    if (attributeId.startsWith(prefix)) {
      for (const token of tokens) {
        state.wheelTokens.add(token);
      }
    }
  }
}

/** The motion, synodic phase and dignity an event gives its bodies. */
function toBodyEvents(
  event: Readonly<CalendarEventRecord>,
  activeMs: number,
): Pick<SkyfieldBodyEventDetail, "kind" | "slug">[] {
  // A dignity holds for the stay in its sign, not the hours around an ingress.
  const prefixes =
    event.start.getTime() <= activeMs && activeMs < event.end.getTime()
      ? SKYFIELD_STAY_EVENT_PREFIXES
      : SKYFIELD_BODY_EVENT_PREFIXES;
  // A planet's turn draws as a station, not as the motion it begins.
  const turn = event.attributes.some(({ id }) => id === "temporality-boundary")
    ? "stations-"
    : "";

  return event.attributes.flatMap(({ id }) =>
    prefixes
      .filter(([prefix]) => id.startsWith(prefix))
      .map(([prefix, kind]) => ({
        kind,
        slug: `${kind === "motion" ? turn : ""}${id.slice(prefix.length)}`,
      })),
  );
}

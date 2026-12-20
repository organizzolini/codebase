import { z } from "zod";

import { flattenFilterRules } from "@codebase/presentation";

import {
  EMPTY_EVENT_FILTER,
  TAG_FIELD_PREFIX,
  TAG_OPERATORS,
} from "../../../../../query-bar/components/filter-strip/hooks/use-filter-query/event-filters.constants";
import { SKYFIELD_STAR_NAMES } from "../../skyfield-backdrop.constants";

import {
  DEFAULT_OBSERVER,
  EMPTY_SKYFIELD_DETAILS,
  EMPTY_SKYFIELD_FACETS,
  OBLIQUITY_DEGREES,
  SKYFIELD_BODY_SLUG_SET,
  SKYFIELD_BODY_SLUGS,
  SKYFIELD_DETAILS_STORE,
  SKYFIELD_MAJOR_ASPECT_SLUGS,
  SKYFIELD_SIGN_SLUG_SET,
  SKYFIELD_SIGN_SLUGS,
} from "./skyfield.constants";

import type { FacetFieldsFragment } from "../../../../../../graphql/generated/operations";
import type { EventFilterQuery } from "../../../../../query-bar/components/filter-strip/hooks/use-filter-query/event-filters.types";
import type {
  SkyfieldBodyDetail,
  SkyfieldCameraPose,
  SkyfieldConstellationDetail,
  SkyfieldDetailsSnapshot,
  SkyfieldFocusTarget,
  SkyfieldHoverCardTarget,
  SkyfieldHoverCardView,
} from "./skyfield.types";

// 🌎 Public Functions

/** Clamps a number to `[minimum, maximum]`. */
export function clampNumber(
  value: number,
  minimum: number,
  maximum: number,
): number {
  return Math.min(maximum, Math.max(minimum, value));
}

/**
 * Computes camera link parameters that center an equatorial point in the full-dome skyfield.
 */
export function computeFocusTarget(
  point: Readonly<{ declinationDegrees: number; rightAscensionHours: number }>,
  vFov: number,
  baseSiderealDegrees?: number,
): SkyfieldFocusTarget {
  const baseSidereal = baseSiderealDegrees ?? readBaseLocalSiderealDegrees();
  const rightAscensionDegrees = point.rightAscensionHours * 15;
  const rawLon =
    DEFAULT_OBSERVER.longitudeDegrees +
    (rightAscensionDegrees - 180 - baseSidereal);
  const lon = roundAngle(wrapLongitude(rawLon));
  const altBottom = roundAngle(
    clampNumber(point.declinationDegrees - 45, -90, 90),
  );

  return { altBottom, lon, vFov };
}

/** Builds the default Skyfield filter from the real Sign, Body, and Aspect database tag facets. */
export function createDefaultSkyfieldFilter(
  facets: readonly FacetFieldsFragment[],
): EventFilterQuery {
  const collectors: Partial<
    Record<string, (facet: FacetFieldsFragment) => string[]>
  > = {
    Aspect: collectDefaultAspectTagIds,
    Body: (facet) => collectMatchingTagIds(facet, SKYFIELD_BODY_SLUG_SET),
    Sign: (facet) => collectMatchingTagIds(facet, SKYFIELD_SIGN_SLUG_SET),
  };
  const rules: EventFilterQuery["rules"] = [];

  for (const facet of facets) {
    const ids = collectors[facet.name]?.(facet) ?? [];

    if (ids.length > 0) {
      rules.push({
        id: `skyfield-${facet.name.toLowerCase()}-default`,
        operator: TAG_OPERATORS.isAnyOf,
        path: [`${TAG_FIELD_PREFIX}${facet.id}`],
        type: "rule",
        value: ids,
      });
    }
  }

  return rules.length === 0
    ? EMPTY_EVENT_FILTER
    : { combinator: "and", id: "skyfield-filter", rules, type: "group" };
}

/**
 * Converts a tropical ecliptic longitude (degrees) to equatorial coordinates.
 */
export function eclipticToEquatorial(longitudeDegrees: number): {
  declinationDegrees: number;
  rightAscensionHours: number;
} {
  const radians = Math.PI / 180;
  const longitude = longitudeDegrees * radians;
  const obliquity = OBLIQUITY_DEGREES * radians;
  const rightAscensionRadians = Math.atan2(
    Math.cos(obliquity) * Math.sin(longitude),
    Math.cos(longitude),
  );
  const declinationRadians = Math.asin(
    Math.sin(obliquity) * Math.sin(longitude),
  );

  return {
    declinationDegrees: declinationRadians / radians,
    rightAscensionHours:
      (((rightAscensionRadians / radians / 15) % 24) + 24) % 24,
  };
}

/** Returns the single menu leaf added or removed between `previous` and `next`. */
export function findToggledLeaf(
  previous: readonly string[],
  next: readonly string[],
): string | undefined {
  return (
    next.find((entry) => !previous.includes(entry)) ??
    previous.find((entry) => !next.includes(entry))
  );
}

/** Builds structured display lines for a hovered body, star, or constellation. */
export function formatSkyfieldHoverCard(
  target: Readonly<SkyfieldHoverCardTarget>,
): SkyfieldHoverCardView | undefined {
  const position = {
    left: Math.min((target.x ?? 0) + 14, (globalThis.innerWidth || 1280) - 310),
    top: Math.min((target.y ?? 0) + 14, (globalThis.innerHeight || 800) - 220),
  };

  if (target.body !== undefined) {
    return formatBodyCard(target.body, position);
  }

  if (target.star !== undefined) {
    return formatStarCard(target.star, position);
  }

  return target.constellation === undefined
    ? undefined
    : formatConstellationCard(target.constellation, position);
}

/** Returns the static empty snapshot for server rendering. */
export function getEmptySkyfieldDetails(): SkyfieldDetailsSnapshot {
  return EMPTY_SKYFIELD_DETAILS;
}

/** Returns the static empty facets array for server rendering. */
export function getEmptySkyfieldFacets(): readonly FacetFieldsFragment[] {
  return EMPTY_SKYFIELD_FACETS;
}

/** Returns the latest loaded skyfield bodies and constellations. */
export function getSkyfieldDetails(): SkyfieldDetailsSnapshot {
  return SKYFIELD_DETAILS_STORE.snapshot;
}

/** Returns the latest loaded database tag facets for resolving Skyfield filter rules. */
export function getSkyfieldFacets(): readonly FacetFieldsFragment[] {
  return SKYFIELD_DETAILS_STORE.facets;
}

/** Notifies live camera subscribers immediately during continuous drag/wheel gestures. */
export function publishLiveSkyfieldCamera(
  pose: Readonly<SkyfieldCameraPose>,
): void {
  const copy = { ...pose };

  for (const listener of SKYFIELD_DETAILS_STORE.cameraListeners) {
    listener(copy);
  }
}

/** Stores fresh skyfield bodies and constellations and notifies subscribers. */
export function publishSkyfieldDetails(
  snapshot: SkyfieldDetailsSnapshot,
): void {
  SKYFIELD_DETAILS_STORE.snapshot = snapshot;

  for (const listener of SKYFIELD_DETAILS_STORE.listeners) {
    listener();
  }
}

/** Stores fresh database tag facets so `useSkyfield` can evaluate real tag rules. */
export function publishSkyfieldFacets(
  facets: readonly FacetFieldsFragment[],
): void {
  if (SKYFIELD_DETAILS_STORE.facets === facets) {
    return;
  }

  SKYFIELD_DETAILS_STORE.facets = facets;

  for (const listener of SKYFIELD_DETAILS_STORE.facetListeners) {
    listener();
  }
}

/** Reads the base local sidereal angle from the active full-dome SVG, or estimates it from now. */
export function readBaseLocalSiderealDegrees(): number {
  const spin =
    typeof document === "undefined"
      ? null
      : document.querySelector("[data-skyfield-spin]");
  const attribute =
    spin instanceof SVGElement
      ? (spin.dataset["skyfieldDisplayLst"] ?? spin.dataset["skyfieldLst"])
      : undefined;
  const parsed = attribute === undefined ? Number.NaN : Number(attribute);

  if (Number.isFinite(parsed)) {
    return parsed;
  }

  const days = Date.now() / 86_400_000 + 2_440_587.5 - 2_451_545;
  const greenwichSidereal = (280.460_618_37 + 360.985_647_366_29 * days) % 360;

  return (
    (((greenwichSidereal + DEFAULT_OBSERVER.longitudeDegrees) % 360) + 360) %
    360
  );
}

/** Evaluates real database `Sign`, `Body`, and `Aspect` tag filter rules into skyfield API slugs. */
export function resolveSkyfieldFilterSelections(
  filter: Readonly<EventFilterQuery> | undefined,
  facets: readonly FacetFieldsFragment[] = [],
): { aspects: string[]; bodies: string[]; signs: string[] } {
  const defaults = {
    aspects: ["major"],
    bodies: [...SKYFIELD_BODY_SLUGS],
    signs: [...SKYFIELD_SIGN_SLUGS],
  };

  if (filter === undefined) {
    return defaults;
  }

  const rules = flattenFilterRules(filter);

  if (rules.length === 0) {
    return { aspects: [], bodies: [], signs: [] };
  }

  const signFacet = facets.find((facet) => facet.name === "Sign");
  const bodyFacet = facets.find((facet) => facet.name === "Body");
  const aspectFacet = facets.find((facet) => facet.name === "Aspect");
  const allowedFieldIds = new Set(
    [signFacet, bodyFacet, aspectFacet]
      .filter((facet) => facet !== undefined)
      .map((facet) => `${TAG_FIELD_PREFIX}${facet.id}`),
  );
  const hasSkyRule = rules.some(
    (rule) => rule.path[0] !== undefined && allowedFieldIds.has(rule.path[0]),
  );

  return hasSkyRule
    ? {
        aspects: evaluateTagFieldRules(rules, aspectFacet),
        bodies: evaluateTagFieldRules(rules, bodyFacet, SKYFIELD_BODY_SLUGS),
        signs: evaluateTagFieldRules(rules, signFacet, SKYFIELD_SIGN_SLUGS),
      }
    : defaults;
}

/** Rounds an angle to one decimal place for compact URL parameters. */
export function roundAngle(value: number): number {
  const rounded = Math.round(value * 10) / 10;

  return Object.is(rounded, -0) ? 0 : rounded;
}

/** Subscribes to live skyfield camera preview updates. */
export function subscribeLiveSkyfieldCamera(
  listener: (pose: SkyfieldCameraPose) => void,
): () => void {
  return subscribeSet(SKYFIELD_DETAILS_STORE.cameraListeners, listener);
}

/** Subscribes to skyfield detail updates for `useSyncExternalStore`. */
export function subscribeSkyfieldDetails(listener: () => void): () => void {
  return subscribeSet(SKYFIELD_DETAILS_STORE.listeners, listener);
}

/** Subscribes to database tag facet updates for `useSyncExternalStore`. */
export function subscribeSkyfieldFacets(listener: () => void): () => void {
  return subscribeSet(SKYFIELD_DETAILS_STORE.facetListeners, listener);
}

/** Wraps an observer longitude into `(-180, 180]`, rounded to one decimal place. */
export function wrapLongitude(degrees: number): number {
  const wrapped = ((((degrees + 180) % 360) + 360) % 360) - 180;
  const rounded = Math.round((wrapped === -180 ? 180 : wrapped) * 10) / 10;

  return Object.is(rounded, -0) ? 0 : rounded;
}

// 🔏 Private Functions

/** Collects the default `Simple / Major` tag ID (or major leaf IDs) from the real Aspect facet. */
function collectDefaultAspectTagIds(facet: FacetFieldsFragment): string[] {
  const ids = new Set<string>();

  for (const value of facet.values) {
    if (value.path === "Simple / Major") {
      return [value.id];
    }

    if (SKYFIELD_MAJOR_ASPECT_SLUGS.has(value.name.trim().toLowerCase())) {
      ids.add(value.id);
    }
  }

  return [...ids];
}

/** Collects unique tag IDs from `facet` whose lowercase name is in `slugs`. */
function collectMatchingTagIds(
  facet: FacetFieldsFragment,
  slugs: ReadonlySet<string>,
): string[] {
  const ids = new Set<string>();

  for (const value of facet.values) {
    if (slugs.has(value.name.trim().toLowerCase())) {
      ids.add(value.id);
    }
  }

  return [...ids];
}

/** Evaluates real database tag rules for one facet, expanding parent tags to all descendant slugs. */
function evaluateTagFieldRules(
  rules: readonly {
    operator: string;
    path: readonly string[];
    value?: unknown;
  }[],
  facet: FacetFieldsFragment | undefined,
  universe?: readonly string[],
): string[] {
  if (facet === undefined) {
    return [];
  }

  const fieldId = `${TAG_FIELD_PREFIX}${facet.id}`;
  const fieldRules = rules.filter((rule) => rule.path[0] === fieldId);

  if (fieldRules.length === 0) {
    return [];
  }

  const allSlugs = universe ?? [
    ...new Set(facet.values.map((value) => toTagSlug(value.name))),
  ];
  let current = [...allSlugs];

  for (const rule of fieldRules) {
    const expanded = expandFacetTagIds(
      facet,
      z.array(z.string()).catch([]).parse(rule.value),
    );

    if (rule.operator === TAG_OPERATORS.isNoneOf) {
      current = current.filter((slug) => !expanded.has(slug));
    } else if (expanded.size > 0) {
      current = current.filter((slug) => expanded.has(slug));
    }
  }

  return current;
}

/** Expands selected tag IDs to their own slug plus all descendant slugs under matching paths. */
function expandFacetTagIds(
  facet: FacetFieldsFragment,
  tagIds: readonly string[],
): Set<string> {
  const picked = new Set(tagIds);
  const prefixes: string[] = [];
  const slugs = new Set<string>();

  for (const value of facet.values) {
    if (picked.has(value.id)) {
      slugs.add(toTagSlug(value.name));
      prefixes.push(`${value.path} / `);
    }
  }

  for (const value of facet.values) {
    if (prefixes.some((prefix) => value.path.startsWith(prefix))) {
      slugs.add(toTagSlug(value.name));
    }
  }

  return slugs;
}

/** Formats a body hover card view. */
function formatBodyCard(
  body: Readonly<SkyfieldBodyDetail>,
  position: Readonly<{ left: number; top: number }>,
): SkyfieldHoverCardView {
  return {
    footer: "Click to focus",
    glyph: body.glyph,
    glyphColor: body.color,
    left: position.left,
    lineOne: `${body.signDegrees.toFixed(1)}° ${body.signName} · ${body.eclipticLongitudeDegrees.toFixed(1)}° ecl`,
    lineTwo: `RA ${body.rightAscensionHours.toFixed(2)}h · Dec ${formatSigned(body.declinationDegrees, 1)}°`,
    stars: [],
    tags: [],
    title: body.name,
    top: position.top,
  };
}

/** Formats a constellation hover card view. */
function formatConstellationCard(
  constellation: Readonly<SkyfieldConstellationDetail>,
  position: Readonly<{ left: number; top: number }>,
): SkyfieldHoverCardView {
  const { brightestMagnitude: bright, faintestMagnitude: faint } =
    constellation;
  const magnitudeSuffix =
    typeof bright === "number" && typeof faint === "number"
      ? ` · mag ${bright.toFixed(1)}–${faint.toFixed(1)}`
      : "";
  const stars = constellation.stars.map((entry) => ({
    ...entry,
    name: SKYFIELD_STAR_NAMES[entry.hipparcosNumber],
  }));

  return {
    left: position.left,
    lineOne: `${String(constellation.starCount)} stars · ${String(constellation.edgeCount)} edges${magnitudeSuffix}`,
    stars,
    tags: constellation.isZodiac
      ? [constellation.designation, "Zodiac"]
      : [constellation.designation],
    title: constellation.name,
    top: position.top,
  };
}

/** Formats a signed numeric string with fixed decimals. */
function formatSigned(value: number, digits: number): string {
  return `${value >= 0 ? "+" : ""}${value.toFixed(digits)}`;
}

/** Formats a catalog star hover card view with its IAU proper name when known. */
function formatStarCard(
  star: NonNullable<SkyfieldHoverCardTarget["star"]>,
  position: Readonly<{ left: number; top: number }>,
): SkyfieldHoverCardView {
  const properName = SKYFIELD_STAR_NAMES[star.hipparcosNumber];
  const hipLabel =
    star.hipparcosNumber > 0 ? `HIP ${String(star.hipparcosNumber)}` : "";
  const tags = [
    ...(properName !== undefined && hipLabel !== "" ? [hipLabel] : []),
    ...(star.constellationName === undefined ? [] : [star.constellationName]),
  ];

  return {
    left: position.left,
    lineOne: `Magnitude ${star.magnitude.toFixed(2)} · B−V ${formatSigned(star.colorIndex, 2)}`,
    lineTwo: `RA ${star.rightAscensionHours.toFixed(2)}h · Dec ${formatSigned(star.declinationDegrees, 1)}°`,
    stars: [],
    tags,
    title: properName ?? (hipLabel || "Catalog star"),
    top: position.top,
  };
}

/** Adds a listener to a subscription set and returns an unsubscribe callback. */
function subscribeSet<T>(set: Set<T>, listener: T): () => void {
  set.add(listener);

  return () => {
    set.delete(listener);
  };
}

/** Normalizes a database tag name to the lowercase underscore slug expected by `caelundas-api`. */
function toTagSlug(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replaceAll(/[\s-]+/gu, "_");
}

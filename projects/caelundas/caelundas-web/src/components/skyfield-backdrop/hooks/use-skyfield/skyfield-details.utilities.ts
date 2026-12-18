import {
  DEFAULT_OBSERVER,
  EMPTY_SKYFIELD_DETAILS,
  OBLIQUITY_DEGREES,
  SKYFIELD_DETAILS_STORE,
} from "./skyfield.constants";

import type {
  SkyfieldBodyDetail,
  SkyfieldConstellationDetail,
  SkyfieldDetailsSnapshot,
  SkyfieldFocusTarget,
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
  target: Readonly<{
    body?: SkyfieldBodyDetail | undefined;
    constellation?: SkyfieldConstellationDetail | undefined;
    star?:
      | Readonly<{
          colorIndex: number;
          constellationName?: string | undefined;
          declinationDegrees: number;
          hipparcosNumber: number;
          magnitude: number;
          rightAscensionHours: number;
        }>
      | undefined;
    x?: number | undefined;
    y?: number | undefined;
  }>,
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

/** Returns the latest loaded skyfield bodies and constellations. */
export function getSkyfieldDetails(): SkyfieldDetailsSnapshot {
  return SKYFIELD_DETAILS_STORE.snapshot;
}

/** Notifies live camera subscribers immediately during continuous drag/wheel gestures. */
export function publishLiveSkyfieldCamera(
  pose: Readonly<{
    altitudeDegrees: number;
    longitudeDegrees: number;
    zoom: number;
  }>,
): void {
  for (const listener of SKYFIELD_DETAILS_STORE.cameraListeners) {
    listener({
      altitudeDegrees: pose.altitudeDegrees,
      longitudeDegrees: pose.longitudeDegrees,
      zoom: pose.zoom,
    });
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

/** Reads the base local sidereal angle from the active full-dome SVG, or estimates it from now. */
export function readBaseLocalSiderealDegrees(): number {
  const spin =
    typeof document === "undefined"
      ? null
      : document.querySelector("[data-skyfield-spin]");
  const attribute =
    spin instanceof SVGElement ? spin.dataset["skyfieldLst"] : undefined;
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

/** Expands `"all"` or explicit slugs to the visible subset. */
export function resolveSelectedSlugs(
  selected: readonly string[],
  allSlugs: readonly string[],
): string[] {
  return selected.includes("all")
    ? [...allSlugs]
    : allSlugs.filter((slug) => selected.includes(slug));
}

/** Rounds an angle to one decimal place for compact URL parameters. */
export function roundAngle(value: number): number {
  const rounded = Math.round(value * 10) / 10;

  return Object.is(rounded, -0) ? 0 : rounded;
}

/** Subscribes to live skyfield camera preview updates. */
export function subscribeLiveSkyfieldCamera(
  listener: (pose: {
    altitudeDegrees: number;
    longitudeDegrees: number;
    zoom: number;
  }) => void,
): () => void {
  SKYFIELD_DETAILS_STORE.cameraListeners.add(listener);

  return () => {
    SKYFIELD_DETAILS_STORE.cameraListeners.delete(listener);
  };
}

/** Subscribes to skyfield detail updates for `useSyncExternalStore`. */
export function subscribeSkyfieldDetails(listener: () => void): () => void {
  SKYFIELD_DETAILS_STORE.listeners.add(listener);

  return () => {
    SKYFIELD_DETAILS_STORE.listeners.delete(listener);
  };
}

/** Wraps an observer longitude into `(-180, 180]`, rounded to one decimal place. */
export function wrapLongitude(degrees: number): number {
  const wrapped = ((((degrees + 180) % 360) + 360) % 360) - 180;
  const rounded = Math.round((wrapped === -180 ? 180 : wrapped) * 10) / 10;

  return Object.is(rounded, -0) ? 0 : rounded;
}

// 🔏 Private Functions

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
  const brightest = constellation.brightestMagnitude;
  const faintest = constellation.faintestMagnitude;
  const magnitudeSuffix =
    typeof brightest === "number" && typeof faintest === "number"
      ? ` · mag ${brightest.toFixed(1)}–${faintest.toFixed(1)}`
      : "";

  return {
    left: position.left,
    lineOne: `${String(constellation.starCount)} stars · ${String(constellation.edgeCount)} edges${magnitudeSuffix}`,
    stars: constellation.stars,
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

/** Formats a catalog star hover card view. */
function formatStarCard(
  star: Readonly<{
    colorIndex: number;
    constellationName?: string | undefined;
    declinationDegrees: number;
    hipparcosNumber: number;
    magnitude: number;
    rightAscensionHours: number;
  }>,
  position: Readonly<{ left: number; top: number }>,
): SkyfieldHoverCardView {
  return {
    left: position.left,
    lineOne: `Magnitude ${star.magnitude.toFixed(2)} · B−V ${formatSigned(star.colorIndex, 2)}`,
    lineTwo: `RA ${star.rightAscensionHours.toFixed(2)}h · Dec ${formatSigned(star.declinationDegrees, 1)}°`,
    stars: [],
    tags: star.constellationName === undefined ? [] : [star.constellationName],
    title:
      star.hipparcosNumber > 0
        ? `HIP ${String(star.hipparcosNumber)}`
        : "Catalog star",
    top: position.top,
  };
}

import { z } from "zod";

import { useConstellationName } from "../use-constellation-name/use-constellation-name";
import {
  SKYFIELD_POLES,
  skyfieldProjectionSchema,
} from "../use-skyfield/projection-names.constants";
import {
  COLOR_DIGITS_PATTERN,
  DEFAULT_CONSTELLATIONS,
  DEFAULT_OBSERVER,
  DEFAULT_OPTIONS,
  LINE_OPACITY_RANGE,
  LINE_WIDTH_RANGE,
  MAXIMUM_STANDARD_PARALLEL_DEGREES,
  OPACITY_RANGE,
  WHOLE_MAP_FIELD_OF_VIEW_DEGREES,
} from "../use-skyfield/skyfield.constants";

import type { SkyfieldPole } from "../use-skyfield/skyfield.types";
import type { SkyfieldOverrides } from "../use-skyfield/use-skyfield.types";
import type { UseSkyfieldOverridesResult } from "./use-skyfield-overrides.types";

// 🧩 Hook

/**
 * Gives a reader of the backdrop's settings from the link; a key that does not parse falls back to its default.
 */
export function useSkyfieldOverrides(): UseSkyfieldOverridesResult {
  // 🪝 Hooks
  const { normalizeConstellationName } = useConstellationName();

  // 🏗 Setup

  // 💪 Handlers
  const readSkyfieldOverrides = (
    search: Readonly<Record<string, unknown>>,
  ): SkyfieldOverrides => ({
    backgroundBottomColor: normalizeHexadecimalColor(
      search["skyfield.bottom"],
      DEFAULT_OPTIONS.backgroundBottomColor,
    ),
    backgroundTopColor: normalizeHexadecimalColor(
      search["skyfield.top"],
      DEFAULT_OPTIONS.backgroundTopColor,
    ),
    bottomAltitudeDegrees: readNumber(
      search["skyfield.altBottom"],
      z.number().min(-90).max(90),
      DEFAULT_OPTIONS.bottomAltitudeDegrees,
    ),
    boundaries: z
      .boolean()
      .catch(DEFAULT_OPTIONS.boundaries)
      .parse(search["skyfield.boundaries"]),
    constellationCards: z
      .boolean()
      .catch(true)
      .parse(search["skyfield.constellationCards"]),
    constellations: readConstellationNames(
      search["skyfield.constellations"],
      normalizeConstellationName,
    ),
    debug: z
      .boolean()
      .catch(DEFAULT_OPTIONS.debug)
      .parse(search["skyfield.debug"]),
    ecliptic: z
      .boolean()
      .catch(DEFAULT_OPTIONS.ecliptic)
      .parse(search["skyfield.ecliptic"]),
    faintestMagnitude: readNumber(
      search["skyfield.maxMag"],
      z.number().min(-2).max(12),
      DEFAULT_OPTIONS.faintestMagnitude,
    ),
    ...readStrokes(search),
    latitudeDegrees: readLatitude(search),
    lines: z
      .boolean()
      .catch(DEFAULT_OPTIONS.lines)
      .parse(search["skyfield.lines"]),
    longitudeDegrees: readNumber(
      search["skyfield.lon"],
      z.number().min(-360).max(360),
      DEFAULT_OBSERVER.longitudeDegrees,
    ),
    off: search["skyfield"] === "off",
    pixelsPerSecond: readNumber(
      search["skyfield.pixelsPerSecond"],
      z.number().positive().max(1000),
      DEFAULT_OPTIONS.pixelsPerSecond,
    ),
    pole: readPole(search),
    projection: skyfieldProjectionSchema
      .catch(DEFAULT_OPTIONS.projection)
      .parse(search["skyfield.projection"]),
    signPie: z.boolean().catch(false).parse(search["skyfield.signPie"]),
    skyOpacity: clampNumber(
      search["skyfield.opacity"],
      OPACITY_RANGE,
      DEFAULT_OPTIONS.skyOpacity,
    ),
    standardParallelDegrees: readNumber(
      search["skyfield.standardParallel"],
      z.number().min(0).max(MAXIMUM_STANDARD_PARALLEL_DEGREES),
      DEFAULT_OPTIONS.standardParallelDegrees,
    ),
    starCards: z.boolean().catch(false).parse(search["skyfield.starCards"]),
    stars: z.boolean().catch(true).parse(search["skyfield.stars"]),
    starScale: readNumber(
      search["skyfield.starScale"],
      z.number().positive().max(10),
      DEFAULT_OPTIONS.starScale,
    ),
    verticalFieldOfViewDegrees: readNumber(
      search["skyfield.vFov"],
      z.number().positive().max(WHOLE_MAP_FIELD_OF_VIEW_DEGREES),
      DEFAULT_OPTIONS.verticalFieldOfViewDegrees,
    ),
  });

  // ♻️ Lifecycle

  // 🎁 Result
  return { readSkyfieldOverrides, seePole };
}

// 🔏 Private Functions

/**
 * Reads a number clamped to a range, or the fallback for anything else.
 */
function clampNumber(
  value: unknown,
  range: { maximum: number; minimum: number },
  fallback: number,
): number {
  return isFiniteNumber(value)
    ? Math.min(range.maximum, Math.max(range.minimum, value))
    : fallback;
}

/**
 * Whether a value is a finite number, as the router reads `0.5` or `2`.
 */
function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

/**
 * Whether a value is text of three or six hexadecimal digits, with or
 * without the `#`, as `skyfield.top` and `skyfield.bottom` take.
 */
function isHexadecimalColor(value: unknown): boolean {
  return typeof value === "string" && COLOR_DIGITS_PATTERN.test(value);
}

/**
 * Reads a three or six digit hexadecimal color as lowercase `#rrggbb`, or the fallback; a number is never read.
 */
function normalizeHexadecimalColor(value: unknown, fallback: string): string {
  if (typeof value !== "string" || !COLOR_DIGITS_PATTERN.test(value)) {
    return fallback;
  }

  const digits = value.replace("#", "").toLowerCase();
  const full =
    digits.length === 3
      ? Array.from(digits, (digit) => `${digit}${digit}`).join("")
      : digits;

  return `#${full}`;
}

/**
 * Reads `skyfield.constellations`: a comma list of names, `all`, `zodiac` or `none`; absent means all of them, `none` or empty no figure.
 */
function readConstellationNames(
  value: unknown,
  normalizeConstellationName: (name: string) => string,
): readonly string[] {
  if (typeof value !== "string") {
    return DEFAULT_CONSTELLATIONS;
  }

  const names = value
    .split(",")
    .map((name) => normalizeConstellationName(name))
    .filter((name) => name !== "");

  return names.includes("none") ? [] : names;
}

/**
 * Reads the latitude the sky is seen from, south below zero.
 */
function readLatitude(search: Readonly<Record<string, unknown>>): number {
  return readNumber(
    search["skyfield.lat"],
    z.number().min(-90).max(90),
    DEFAULT_OBSERVER.latitudeDegrees,
  );
}

/**
 * Reads a number the schema accepts, or the fallback.
 */
function readNumber(
  value: unknown,
  schema: z.ZodNumber,
  fallback: number,
): number {
  return schema.catch(fallback).parse(value);
}

/**
 * Reads the pole the sky is drawn about, else the one a latitude sees.
 */
function readPole(search: Readonly<Record<string, unknown>>): SkyfieldPole {
  return z
    .enum(SKYFIELD_POLES)
    .catch(seePole(readLatitude(search)))
    .parse(search["skyfield.pole"]);
}

/**
 * Reads one stroke from the link: `<prefix>Color`, `Opacity` and `Width`, clamped; an unreadable key falls back and is named as rejected.
 */
function readStroke(
  search: Readonly<Record<string, unknown>>,
  prefix: "skyfield.boundary" | "skyfield.ecliptic" | "skyfield.line",
  fallback: { color: string; opacity: number; width: number },
): { color: string; opacity: number; rejected: string[]; width: number } {
  const [colorKey, opacityKey, widthKey] = [
    `${prefix}Color`,
    `${prefix}Opacity`,
    `${prefix}Width`,
  ];
  const checks = [
    [colorKey, isHexadecimalColor(search[colorKey])],
    [opacityKey, isFiniteNumber(search[opacityKey])],
    [widthKey, isFiniteNumber(search[widthKey])],
  ] as const;

  return {
    color: normalizeHexadecimalColor(search[colorKey], fallback.color),
    opacity: clampNumber(
      search[opacityKey],
      LINE_OPACITY_RANGE,
      fallback.opacity,
    ),
    rejected: checks
      .filter(([key, read]) => search[key] !== undefined && !read)
      .map(([key]) => key),
    width: clampNumber(search[widthKey], LINE_WIDTH_RANGE, fallback.width),
  };
}

/**
 * Reads how the figures, the ecliptic and the boundaries are stroked, naming every key the
 * link gives a value it cannot read.
 */
function readStrokes(
  search: Readonly<Record<string, unknown>>,
): Pick<
  SkyfieldOverrides,
  | "boundaryColor"
  | "boundaryOpacity"
  | "boundaryWidth"
  | "eclipticColor"
  | "eclipticOpacity"
  | "eclipticWidth"
  | "lineColor"
  | "lineOpacity"
  | "lineWidth"
  | "rejectedKeys"
> {
  const line = readStroke(search, "skyfield.line", {
    color: DEFAULT_OPTIONS.lineColor,
    opacity: DEFAULT_OPTIONS.lineOpacity,
    width: DEFAULT_OPTIONS.lineWidth,
  });
  const boundary = readStroke(search, "skyfield.boundary", {
    color: DEFAULT_OPTIONS.boundaryColor,
    opacity: DEFAULT_OPTIONS.boundaryOpacity,
    width: DEFAULT_OPTIONS.boundaryWidth,
  });
  const ecliptic = readStroke(search, "skyfield.ecliptic", {
    color: DEFAULT_OPTIONS.eclipticColor,
    opacity: DEFAULT_OPTIONS.eclipticOpacity,
    width: DEFAULT_OPTIONS.eclipticWidth,
  });

  return {
    boundaryColor: boundary.color,
    boundaryOpacity: boundary.opacity,
    boundaryWidth: boundary.width,
    eclipticColor: ecliptic.color,
    eclipticOpacity: ecliptic.opacity,
    eclipticWidth: ecliptic.width,
    lineColor: line.color,
    lineOpacity: line.opacity,
    lineWidth: line.width,
    rejectedKeys: [
      ...line.rejected,
      ...ecliptic.rejected,
      ...boundary.rejected,
    ],
  };
}

/**
 * The pole a latitude sees, north from the equator.
 */
function seePole(latitudeDegrees: number): SkyfieldPole {
  return latitudeDegrees < 0 ? "south" : DEFAULT_OPTIONS.pole;
}

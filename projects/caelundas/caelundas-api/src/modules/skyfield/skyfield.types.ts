// 🏷️ Types

/**
 * One stretch of the color ramp, in B−V color index and RGB.
 */
export interface ColorSegment {
  from: number;
  fromColor: readonly [number, number, number];
  to: number;
  toColor: readonly [number, number, number];
}

/** Static metadata for a celestial body plotted on the skyfield. */
export interface SkyfieldBodyDefinition {
  color: string;
  glyph: string;
  name: string;
  radius: number;
  slug: string;
}

/** A sky point: right ascension hours, then declination degrees. */
export type SkyPoint = readonly [
  rightAscensionHours: number,
  declinationDegrees: number,
];

/** A sky direction as a vector from Earth's center. */
export type SkyVector = readonly [x: number, y: number, z: number];

/** Static definition for one Wheel of the Year division boundary. */
export interface WheelDivisionDefinition {
  color: string;
  kind: "eighth" | "quarter";
  longitudeDegrees: number;
  name: string;
  seasonName?: string;
  slug: string;
}

/** Static metadata for one tropical zodiac sign along the ecliptic. */
export interface ZodiacSignDefinition {
  name: string;
  slug: string;
  startLongitude: number;
}

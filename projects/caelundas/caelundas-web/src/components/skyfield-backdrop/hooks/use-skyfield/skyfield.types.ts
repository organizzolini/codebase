// 🏷️ Types

/**
 * A constellation the sky draws a figure for.
 */
export interface ConstellationListing {
  /** The Latin name, such as `Ursa Major`. */
  name: string;
  zodiac: boolean;
}

/** Static listing for a planetary aspect offered in the Skyfield Lines menu. */
export interface SkyfieldAspectListing {
  angleDegrees: number;
  glyph: string;
  group: "major" | "minor";
  name: string;
  slug: string;
}

/** Computed position of a celestial body returned by the skyfield query. */
export interface SkyfieldBodyDetail {
  color: string;
  declinationDegrees: number;
  eclipticLongitudeDegrees: number;
  glyph: string;
  name: string;
  radius: number;
  rightAscensionHours: number;
  signDegrees: number;
  signName: string;
  slug: string;
}

/** Static listing for a celestial body offered in the Skyfield toolbar. */
export interface SkyfieldBodyListing {
  glyph: string;
  name: string;
  slug: string;
}

/** Constellation metadata returned by the skyfield query for hover cards. */
export interface SkyfieldConstellationDetail {
  brightestMagnitude?: null | number | undefined;
  designation: string;
  edgeCount: number;
  faintestMagnitude?: null | number | undefined;
  isZodiac: boolean;
  name: string;
  starCount: number;
  stars: readonly SkyfieldConstellationStarDetail[];
}

/** One catalog star in a constellation's figure. */
export interface SkyfieldConstellationStarDetail {
  colorIndex: number;
  declinationDegrees: number;
  hipparcosNumber: number;
  magnitude: number;
  rightAscensionHours: number;
}

/** Latest bodies and constellation metadata loaded for the Skyfield explorer. */
export interface SkyfieldDetailsSnapshot {
  bodies: readonly SkyfieldBodyDetail[];
  constellations: readonly SkyfieldConstellationDetail[];
}

/** Camera parameters that center a target point in the viewport. */
export interface SkyfieldFocusTarget {
  altBottom: number;
  lon: number;
  vFov: number;
}

/** Formatted display lines for a constellation, star, or body hover card. */
export interface SkyfieldHoverCardView {
  footer?: string | undefined;
  glyph?: string | undefined;
  glyphColor?: string | undefined;
  left: number;
  lineOne: string;
  lineTwo?: string | undefined;
  stars: readonly { hipparcosNumber: number; magnitude: number }[];
  tags: readonly string[];
  title: string;
  top: number;
}

/** Static listing for one tropical zodiac sign along the ecliptic. */
export interface ZodiacSignListing {
  glyph: string;
  midpointLongitude: number;
  name: string;
  slug: string;
}

// 🔐 Private Constants

// 🔑 Public Constants

/** Reach of a sign or season division either side of the ecliptic. */
export const DIVISION_HALF_LATITUDE_DEGREES = 12;

/** Longitude between a sign's glyph and the boundary it sits beside. */
export const SIGN_GLYPH_BOUNDARY_OFFSET_DEGREES = 3;

/** Latitude of the sign glyphs, just south of the ecliptic. */
export const SIGN_GLYPH_LATITUDE_DEGREES = -3.5;

/** Where each decan's and half's glyph sits, clear of the signs' own. */
export const SIGN_PORTIONS = [
  {
    division: "decans",
    latitudeDegrees: 3.5,
    middleDegrees: 5,
    slug: "first_decan",
  },
  {
    division: "decans",
    latitudeDegrees: 3.5,
    middleDegrees: 15,
    slug: "second_decan",
  },
  {
    division: "decans",
    latitudeDegrees: 3.5,
    middleDegrees: 25,
    slug: "third_decan",
  },
  {
    division: "halves",
    latitudeDegrees: SIGN_GLYPH_LATITUDE_DEGREES,
    middleDegrees: 7.5,
    slug: "first_half",
  },
  {
    division: "halves",
    latitudeDegrees: SIGN_GLYPH_LATITUDE_DEGREES,
    middleDegrees: 22.5,
    slug: "second_half",
  },
] as const;

/** Degrees into a sign of each tick, by the kind it divides. */
export const SUBDIVISION_TICKS = [
  { degrees: 10, division: "decans" },
  { degrees: 15, division: "halves" },
  { degrees: 20, division: "decans" },
] as const;

/** Reach of a decan or half-sign tick either side of the ecliptic. */
export const SUBDIVISION_HALF_LATITUDE_DEGREES = 4.5;

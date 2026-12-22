// 🔐 Private Constants

import { bodyDisplayName } from "../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.utilities";
import { asteroids } from "../../../ephemeris/modules/ephemeris-constants/symbol-ephemeris.constants";
import { SOLAR_INTERVAL_NAMES } from "../../../perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle.constants";

import {
  ASTEROID_PLACEMENT,
  ASTEROID_SUBGROUPS,
  POINT_NAMES,
  POINT_SUBGROUP_BY_POINT,
  POINT_SUBGROUPS,
} from "./tag-dimensions.constants";

/** A planet's synodic stages, in the order its cycle with the Sun reaches them. */
const SYNODIC_STAGES: readonly string[] = [
  "Conjunction",
  "Rise and set",
  "Visibility",
  "Widening",
  "Elongation",
  "Brightest",
  "Opposition",
  "Closing",
];

/** Every minor planet's name and subgroup, in rank order. */
const ASTEROIDS = asteroids
  .filter((asteroid) => asteroid !== "lilith")
  .toSorted(
    (left, right) =>
      ASTEROID_PLACEMENT[left].rank - ASTEROID_PLACEMENT[right].rank,
  )
  .map((asteroid) => ({
    name: bodyDisplayName(asteroid),
    subgroup: ASTEROID_PLACEMENT[asteroid].subgroup,
  }));

/** Every point's name and subgroup, in rank order. */
const POINTS = POINT_NAMES.map((point) => ({
  name: bodyDisplayName(point),
  subgroup: POINT_SUBGROUP_BY_POINT[point],
}));

// 🔑 Public Constants

/**
 * Each node's children in rank order, by parent path; roots under "".
 */
export const TAG_CHILD_RANKS: Readonly<Record<string, readonly string[]>> = {
  "": [
    "Sign",
    "Body",
    "Aspect",
    "Lunar",
    "Planetary",
    "Daily",
    "Yearly",
    "Eclipse",
    "Temporality",
  ],
  Aspect: ["Simple", "Compound", "Nature", "Harmonic", "Phase"],
  "Aspect / Compound": [
    "Triple",
    "Quadruple",
    "Quintuple",
    "Sextuple",
    "Stellium",
    "Focal Body",
  ],
  "Aspect / Nature": ["Hard", "Soft", "Neutral"],
  "Aspect / Phase": ["Forming", "Exact", "Dissolving"],
  "Aspect / Simple": ["Major", "Minor", "Specialty"],
  "Aspect / Simple / Major": [
    "Conjunct",
    "Sextile",
    "Square",
    "Trine",
    "Opposite",
  ],
  "Aspect / Simple / Minor": [
    "Semisextile",
    "Semisquare",
    "Sesquiquadrate",
    "Quincunx",
  ],
  "Aspect / Simple / Specialty": [
    "Undecile",
    "Decile",
    "Novile",
    "Septile",
    "Quintile",
    "Tredecile",
    "Biquintile",
  ],
  Body: ["Luminary", "Planet", "Asteroid", "Point"],
  "Body / Asteroid": [
    ...ASTEROID_SUBGROUPS,
    ...ASTEROIDS.map(({ name }) => name),
  ],
  ...Object.fromEntries(
    ASTEROID_SUBGROUPS.map((subgroup): [string, readonly string[]] => [
      `Body / Asteroid / ${subgroup}`,
      ASTEROIDS.filter((asteroid) => asteroid.subgroup === subgroup).map(
        ({ name }) => name,
      ),
    ]),
  ),
  "Body / Luminary": ["Sun", "Moon"],
  // A planet has one rank, whichever parent lists it, so each list holds the planets in their order: they come first, then the groups.
  "Body / Planet": [
    "Mercury",
    "Venus",
    "Mars",
    "Jupiter",
    "Saturn",
    "Uranus",
    "Neptune",
    "Pluto",
    "Inner",
    "Outer",
    "Polarity",
  ],
  "Body / Planet / Inner": ["Personal", "Social"],
  "Body / Planet / Inner / Personal": ["Mercury", "Venus", "Mars"],
  "Body / Planet / Inner / Social": [
    "Mercury",
    "Venus",
    "Mars",
    "Jupiter",
    "Saturn",
  ],
  "Body / Planet / Outer": [
    "Mercury",
    "Venus",
    "Mars",
    "Jupiter",
    "Saturn",
    "Uranus",
    "Neptune",
    "Pluto",
  ],
  "Body / Planet / Polarity": ["Benefic", "Malefic"],
  "Body / Planet / Polarity / Benefic": ["Jupiter", "Venus"],
  "Body / Planet / Polarity / Malefic": ["Saturn", "Mars"],
  "Body / Point": [...POINT_SUBGROUPS, ...POINTS.map(({ name }) => name)],
  ...Object.fromEntries(
    POINT_SUBGROUPS.map((subgroup): [string, readonly string[]] => [
      `Body / Point / ${subgroup}`,
      POINTS.filter((point) => point.subgroup === subgroup).map(
        ({ name }) => name,
      ),
    ]),
  ),
  Daily: ["Solar", "Lunar", "Twilight"],
  "Daily / Lunar": ["Rise", "Zenith", "Set", "Nadir", "Moon Up", "Moon Down"],
  "Daily / Solar": ["Rise", "Zenith", "Set", "Nadir", "Daylight", "Night"],
  "Daily / Twilight": [
    "Astronomical Dawn",
    "Nautical Dawn",
    "Civil Dawn",
    "Civil Dusk",
    "Nautical Dusk",
    "Astronomical Dusk",
    "Astronomical Twilight",
    "Nautical Twilight",
  ],
  Eclipse: ["Solar", "Lunar", "Frame", "Phase"],
  "Eclipse / Frame": ["Geocentric", "Topocentric"],
  "Eclipse / Lunar": ["Total", "Partial"],
  "Eclipse / Phase": ["Beginning", "Maximum", "Ending"],
  "Eclipse / Solar": ["Total", "Annular", "Partial"],
  Lunar: ["Phase", "Apsides"],
  "Lunar / Apsides": ["Perigee", "Apogee", "Advancing", "Retreating"],
  "Lunar / Phase": [
    "New",
    "Waxing Crescent",
    "First Quarter",
    "Waxing Gibbous",
    "Full",
    "Waning Gibbous",
    "Last Quarter",
    "Waning Crescent",
  ],
  Planetary: ["Direction", "Synodic"],
  "Planetary / Direction": ["Retrograde", "Prograde", "Station"],
  "Planetary / Direction / Station": ["Retrograde", "Prograde"],
  "Planetary / Synodic": [
    "Mercurian",
    "Venusian",
    "Martian",
    ...SYNODIC_STAGES,
  ],
  Sign: ["Transit", "Zodiac", "Dignity"],
  "Sign / Dignity": [
    "Domicile",
    "Exaltation",
    "Detriment",
    "Fall",
    "Peregrine",
  ],
  "Sign / Transit": ["Full", "Decan", "Half"],
  "Sign / Transit / Decan": ["First Decan", "Second Decan", "Third Decan"],
  "Sign / Transit / Half": ["First Half", "Second Half"],
  "Sign / Zodiac": [
    "Aries",
    "Taurus",
    "Gemini",
    "Cancer",
    "Leo",
    "Virgo",
    "Libra",
    "Scorpio",
    "Sagittarius",
    "Capricorn",
    "Aquarius",
    "Pisces",
    "Element",
    "Modality",
    "Polarity",
  ],
  "Sign / Zodiac / Element": ["Fire", "Earth", "Air", "Water"],
  "Sign / Zodiac / Modality": ["Cardinal", "Fixed", "Mutable"],
  "Sign / Zodiac / Polarity": ["Positive", "Negative"],
  Temporality: ["Perfective", "Progressive"],
  "Temporality / Perfective": ["Boundary"],
  "Temporality / Progressive": [
    "Minutes",
    "Hours",
    "Days",
    "Weeks",
    "Months",
    "Years",
    "Decades",
    "Centuries",
  ],
  Yearly: ["Quarters", "Eighths", "Hexadecan", "Interval", "Helios", "Season"],
  "Yearly / Helios": ["Perihelion", "Aphelion", "Advancing", "Retreating"],
  "Yearly / Interval": SOLAR_INTERVAL_NAMES,
  "Yearly / Quarters": ["Solstice", "Equinox"],
  "Yearly / Season": ["Spring", "Summer", "Autumn", "Winter"],
};

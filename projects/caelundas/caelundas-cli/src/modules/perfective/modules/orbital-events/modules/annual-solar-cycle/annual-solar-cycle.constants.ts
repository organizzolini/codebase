import type { SolarYearPoint, SolarYearSpan } from "./annual-solar-cycle.types";

// 🔐 Private Constants

/** The season each equinox or solstice begins, with its symbol. */
const SEASON_BY_SEASON_START = [
  { season: "Spring", start: "Vernal Equinox", symbol: "🌸" },
  { season: "Summer", start: "Summer Solstice", symbol: "🌞" },
  { season: "Autumn", start: "Autumnal Equinox", symbol: "🍂" },
  { season: "Winter", start: "Winter Solstice", symbol: "☃️" },
] as const;

/** The halves of the year by light: longer or shorter days. */
const HALVES_OF_THE_YEAR = [
  ["Brightening", "Winter Solstice", "Summer Solstice", "🌅"],
  ["Darkening", "Summer Solstice", "Winter Solstice", "🌇"],
  ["Brighter", "Vernal Equinox", "Autumnal Equinox", "🔆"],
  ["Darker", "Autumnal Equinox", "Vernal Equinox", "🔅"],
] as const;

// 🔑 Public Constants

export const ANNUAL_SOLAR_CYCLE_BASE_TAGS = [
  "Astronomy",
  "Astrology",
  "Annual Solar Cycle",
  "Solar",
  "Sun",
] as const;

export const APHELION_TAG = "Aphelion";
export const PERIHELION_TAG = "Perihelion";

export const SOLAR_ADVANCING_TAG = "Advancing";
export const SOLAR_RETREATING_TAG = "Retreating";

export const SOLAR_ADVANCING_DESCRIPTION =
  "Solar Advancing (Aphelion to Perihelion)";
export const SOLAR_RETREATING_DESCRIPTION =
  "Solar Retreating (Perihelion to Aphelion)";

export const SOLAR_ADVANCING_SUMMARY = "☀️🔥 Solar Advancing";
export const SOLAR_RETREATING_SUMMARY = "☀️❄️ Solar Retreating";

export const SOLAR_CYCLE_EVENT_TIMEZONE = "America/New_York";

/** Degrees of solar longitude between points of the year. */
export const DEGREES_PER_SOLAR_YEAR_POINT = 22.5;

/** Degrees of the Sun's longitude in one season. */
export const DEGREES_PER_SEASON = 90;

/** Degrees of the Sun's longitude in one Wheel span. */
export const DEGREES_PER_WHEEL_SPAN = 45;

/** Degrees of the Sun's longitude in a half year. */
export const DEGREES_PER_HALF_YEAR = 180;

/** Minutes between search probes, inside the days between points. */
export const SOLAR_SEARCH_STEP_MINUTES = 1440;

/** The seasons in order from the vernal equinox, four points each. */
export const SEASONS_IN_ORDER = [
  "Spring",
  "Summer",
  "Autumn",
  "Winter",
] as const;

/** The sixteen points of the year; named ones at even places. */
export const SOLAR_YEAR_POINTS = [
  "Vernal Equinox",
  "First Hexadecan",
  "Beltane",
  "Third Hexadecan",
  "Summer Solstice",
  "Fifth Hexadecan",
  "Lammas",
  "Seventh Hexadecan",
  "Autumnal Equinox",
  "Ninth Hexadecan",
  "Samhain",
  "Eleventh Hexadecan",
  "Winter Solstice",
  "Thirteenth Hexadecan",
  "Imbolc",
  "Fifteenth Hexadecan",
] as const;

/** The symbol of each point of the year. */
export const SYMBOL_BY_SOLAR_YEAR_POINT: Record<SolarYearPoint, string> = {
  "Autumnal Equinox": "🍂",
  Beltane: "🌼",
  "Eleventh Hexadecan": "🧤",
  "Fifteenth Hexadecan": "🌨️",
  "Fifth Hexadecan": "⛱️",
  "First Hexadecan": "🌳",
  Imbolc: "🐑",
  Lammas: "🌾",
  "Ninth Hexadecan": "🍁",
  Samhain: "🎃",
  "Seventh Hexadecan": "🎑",
  "Summer Solstice": "🌞",
  "Third Hexadecan": "🌻",
  "Thirteenth Hexadecan": "❄️",
  "Vernal Equinox": "🌸",
  "Winter Solstice": "☃️",
};

/** The sixteen pre- and post- intervals between the points, in year order. */
export const SOLAR_INTERVAL_NAMES: readonly string[] = SOLAR_YEAR_POINTS.map(
  (point, index) =>
    index % 2 === 0
      ? `Post-${point}`
      : `Pre-${SOLAR_YEAR_POINTS[(index + 1) % SOLAR_YEAR_POINTS.length] ?? ""}`,
);

/** The spans between neighboring named points, in year order. */
export const SOLAR_WHEEL_NAMES = [
  "Ostara to Beltane",
  "Beltane to Litha",
  "Litha to Lammas",
  "Lammas to Mabon",
  "Mabon to Samhain",
  "Samhain to Yule",
  "Yule to Imbolc",
  "Imbolc to Ostara",
] as const;

/** The half years by light. */
export const SOLAR_LIGHT_NAMES = HALVES_OF_THE_YEAR.map(([name]) => name);

/** Every span of the Sun's year between two of its points. */
export const SOLAR_YEAR_SPANS: readonly SolarYearSpan[] = [
  ...SEASON_BY_SEASON_START.map(({ season, start, symbol }, index) => ({
    description: season,
    from: start,
    name: season,
    symbol,
    tags: [season],
    to: SEASON_BY_SEASON_START[(index + 1) % 4]?.start ?? start,
  })),
  ...SOLAR_INTERVAL_NAMES.map((name, index) => {
    const from = SOLAR_YEAR_POINTS[index] ?? "";
    const to = SOLAR_YEAR_POINTS[(index + 1) % SOLAR_YEAR_POINTS.length] ?? "";

    return {
      description: `${name} (${from} to ${to})`,
      from,
      name,
      tags: [name, SEASONS_IN_ORDER[Math.floor(index / 4)] ?? ""],
      to,
    };
  }),
  ...SOLAR_WHEEL_NAMES.map((name, index) => {
    const from = SOLAR_YEAR_POINTS[index * 2] ?? "";
    const to =
      SOLAR_YEAR_POINTS[(index * 2 + 2) % SOLAR_YEAR_POINTS.length] ?? "";

    return {
      description: `${name} (${from} to ${to})`,
      from,
      name,
      tags: [name, SEASONS_IN_ORDER[Math.floor(index / 2)] ?? ""],
      to,
    };
  }),
  ...HALVES_OF_THE_YEAR.map(([word, from, to, symbol]) => ({
    description: `${word} Half of the Year (${from} to ${to})`,
    from,
    name: `${word} Half of the Year`,
    symbol,
    tags: [word],
    to,
  })),
];

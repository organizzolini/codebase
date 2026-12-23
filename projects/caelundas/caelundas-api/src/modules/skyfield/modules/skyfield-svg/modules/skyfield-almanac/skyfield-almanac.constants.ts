import type { WheelDivisionDefinition } from "../../../../skyfield.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** How far either side of the ecliptic a decan or half-sign tick reaches. */
export const SUBDIVISION_HALF_LATITUDE_DEGREES = 4.5;

/** Ecliptic latitude where Wheel of the Year spoke labels sit along the ecliptic. */
export const WHEEL_LABEL_LATITUDE_DEGREES = 12;

/** Inner ecliptic latitude where seasonal wedge labels sit clear of spoke labels. */
export const WHEEL_SEASON_LABEL_LATITUDE_DEGREES = 28;

/** Approximate tropical ecliptic longitude of Earth's perihelion (early January). */
export const SOLAR_PERIHELION_LONGITUDE_DEGREES = 103;

/** How far either side of the ecliptic a hexadecan tick reaches. */
export const HEXADECAN_HALF_LATITUDE_DEGREES = 6;

/** Approximate tropical ecliptic longitude of Earth's aphelion (early July). */
export const SOLAR_APHELION_LONGITUDE_DEGREES = 283;

/** Eight Wheel of the Year ecliptic divisions (quarters and cross-quarter sabbats). */
export const WHEEL_OF_THE_YEAR_DIVISIONS: readonly WheelDivisionDefinition[] = [
  {
    color: "#4ade80",
    glyph: "🌸",
    kind: "quarter",
    longitudeDegrees: 0,
    name: "Vernal Equinox",
    seasonName: "Spring",
    slug: "spring",
  },
  {
    color: "#a3e635",
    glyph: "🌼",
    kind: "eighth",
    longitudeDegrees: 45,
    name: "Beltane",
    slug: "beltane",
  },
  {
    color: "#fbbf24",
    glyph: "🌞",
    kind: "quarter",
    longitudeDegrees: 90,
    name: "Summer Solstice",
    seasonName: "Summer",
    slug: "summer",
  },
  {
    color: "#f59e0b",
    glyph: "🌾",
    kind: "eighth",
    longitudeDegrees: 135,
    name: "Lammas",
    slug: "lammas",
  },
  {
    color: "#fb923c",
    glyph: "🍂",
    kind: "quarter",
    longitudeDegrees: 180,
    name: "Autumnal Equinox",
    seasonName: "Autumn",
    slug: "autumn",
  },
  {
    color: "#c084fc",
    glyph: "🎃",
    kind: "eighth",
    longitudeDegrees: 225,
    name: "Samhain",
    slug: "samhain",
  },
  {
    color: "#60a5fa",
    glyph: "☃\uFE0F",
    kind: "quarter",
    longitudeDegrees: 270,
    name: "Winter Solstice",
    seasonName: "Winter",
    slug: "winter",
  },
  {
    color: "#38bdf8",
    glyph: "🐑",
    kind: "eighth",
    longitudeDegrees: 315,
    name: "Imbolc",
    slug: "imbolc",
  },
];

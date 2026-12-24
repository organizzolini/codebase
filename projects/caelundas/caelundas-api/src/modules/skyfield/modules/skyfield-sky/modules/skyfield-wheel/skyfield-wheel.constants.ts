import type { WheelDivisionDefinition } from "../../../../skyfield.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Ecliptic latitude where Wheel of the Year spoke labels sit along the ecliptic. */
export const WHEEL_LABEL_LATITUDE_DEGREES = 12;

/** Inner ecliptic latitude where seasonal wedge labels sit clear of spoke labels. */
export const WHEEL_SEASON_LABEL_LATITUDE_DEGREES = 28;

/** How far either side of the ecliptic a hexadecan tick reaches. */
export const HEXADECAN_HALF_LATITUDE_DEGREES = 6;

/** Ecliptic latitude of the solar apsis markers, just south of the ecliptic. */
export const SOLAR_APSIS_LATITUDE_DEGREES = -5;

/** Perihelion (early January) and aphelion (early July), at approximate longitudes. */
export const SOLAR_APSIDES = [
  {
    color: "#f59e0b",
    longitudeDegrees: 103,
    name: "Perihelion",
    slug: "perihelion",
  },
  {
    color: "#93c5fd",
    longitudeDegrees: 283,
    name: "Aphelion",
    slug: "aphelion",
  },
] as const;

/** Eight Wheel of the Year ecliptic divisions (quarters and cross-quarter sabbats). */
export const WHEEL_OF_THE_YEAR_DIVISIONS: readonly WheelDivisionDefinition[] = [
  {
    color: "#4ade80",
    kind: "quarter",
    longitudeDegrees: 0,
    name: "Vernal Equinox",
    seasonName: "Spring",
    slug: "spring",
  },
  {
    color: "#a3e635",
    kind: "eighth",
    longitudeDegrees: 45,
    name: "Beltane",
    slug: "beltane",
  },
  {
    color: "#fbbf24",
    kind: "quarter",
    longitudeDegrees: 90,
    name: "Summer Solstice",
    seasonName: "Summer",
    slug: "summer",
  },
  {
    color: "#f59e0b",
    kind: "eighth",
    longitudeDegrees: 135,
    name: "Lammas",
    slug: "lammas",
  },
  {
    color: "#fb923c",
    kind: "quarter",
    longitudeDegrees: 180,
    name: "Autumnal Equinox",
    seasonName: "Autumn",
    slug: "autumn",
  },
  {
    color: "#c084fc",
    kind: "eighth",
    longitudeDegrees: 225,
    name: "Samhain",
    slug: "samhain",
  },
  {
    color: "#60a5fa",
    kind: "quarter",
    longitudeDegrees: 270,
    name: "Winter Solstice",
    seasonName: "Winter",
    slug: "winter",
  },
  {
    color: "#38bdf8",
    kind: "eighth",
    longitudeDegrees: 315,
    name: "Imbolc",
    slug: "imbolc",
  },
];

/** What `all` asks for; hexadecans and a season are only ever named. */
export const WHEEL_PARTS_OF_ALL = [
  "eighths",
  "helios",
  "intervals",
  "quarters",
] as const;

import type { SkyfieldBodyDefinition } from "../../skyfield.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** All twenty celestial bodies plotted on the skyfield (luminaries, planets, asteroids, lunar points). */
export const SKYFIELD_BODIES: readonly SkyfieldBodyDefinition[] = [
  { color: "#ffd166", glyph: "☉\uFE0E", name: "Sun", radius: 7, slug: "sun" },
  { color: "#e2e8f0", glyph: "☽\uFE0E", name: "Moon", radius: 6, slug: "moon" },
  {
    color: "#cbd5e1",
    glyph: "☿\uFE0E",
    name: "Mercury",
    radius: 4,
    slug: "mercury",
  },
  {
    color: "#fde68a",
    glyph: "♀\uFE0E",
    name: "Venus",
    radius: 5,
    slug: "venus",
  },
  {
    color: "#f87171",
    glyph: "♂\uFE0E",
    name: "Mars",
    radius: 4.5,
    slug: "mars",
  },
  {
    color: "#fdba74",
    glyph: "♃\uFE0E",
    name: "Jupiter",
    radius: 5.5,
    slug: "jupiter",
  },
  {
    color: "#fcd34d",
    glyph: "♄\uFE0E",
    name: "Saturn",
    radius: 5,
    slug: "saturn",
  },
  {
    color: "#67e8f9",
    glyph: "♅\uFE0E",
    name: "Uranus",
    radius: 4.5,
    slug: "uranus",
  },
  {
    color: "#60a5fa",
    glyph: "♆\uFE0E",
    name: "Neptune",
    radius: 4.5,
    slug: "neptune",
  },
  {
    color: "#c4b5fd",
    glyph: "♇\uFE0E",
    name: "Pluto",
    radius: 3.8,
    slug: "pluto",
  },
  {
    color: "#a3e635",
    glyph: "⚳\uFE0E",
    name: "Ceres",
    radius: 3.6,
    slug: "ceres",
  },
  {
    color: "#34d399",
    glyph: "⚴\uFE0E",
    name: "Pallas",
    radius: 3.6,
    slug: "pallas",
  },
  {
    color: "#f472b6",
    glyph: "⚵\uFE0E",
    name: "Juno",
    radius: 3.6,
    slug: "juno",
  },
  {
    color: "#fb923c",
    glyph: "⚶\uFE0E",
    name: "Vesta",
    radius: 3.6,
    slug: "vesta",
  },
  {
    color: "#c084fc",
    glyph: "⚷\uFE0E",
    name: "Chiron",
    radius: 3.8,
    slug: "chiron",
  },
  {
    color: "#a78bfa",
    glyph: "⚸\uFE0E",
    name: "Lilith",
    radius: 3.5,
    slug: "lilith",
  },
  {
    color: "#38bdf8",
    glyph: "☊\uFE0E",
    name: "North Lunar Node",
    radius: 3.8,
    slug: "north_lunar_node",
  },
  {
    color: "#818cf8",
    glyph: "☋\uFE0E",
    name: "South Lunar Node",
    radius: 3.8,
    slug: "south_lunar_node",
  },
  {
    color: "#94a3b8",
    glyph: "☾",
    name: "Lunar Apogee",
    radius: 3.5,
    slug: "lunar_apogee",
  },
  {
    color: "#facc15",
    glyph: "☽",
    name: "Lunar Perigee",
    radius: 3.5,
    slug: "lunar_perigee",
  },
];

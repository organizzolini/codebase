import { POINT_SUBGROUPS } from "../../../tag-paths/tag-dimensions.constants";

import { POINT_SUBGROUP_METADATA } from "./tag-metadata-notes.constants";

import type { TagMenuFlag } from "../../tags.types";

// 🔐 Private Constants

// A tag an event carries is filtered and grouped by, as a leaf too, but not sorted by: Sort does not offer it.
// A structural tag no event carries, a parent such as Zodiac or Major, is only grouped
// and sorted by, and Filter leaves it out, unless a view filters by it.

/** Tags no event carries, only parents of ones that do; roots included. */
const STRUCTURAL_TAGS: readonly string[] = [
  "Aspect",
  "Aspect / Compound",
  "Aspect / Compound / Focal Body",
  "Aspect / Compound / Quadruple",
  "Aspect / Compound / Quintuple",
  "Aspect / Compound / Sextuple",
  "Aspect / Compound / Stellium",
  "Aspect / Compound / Triple",
  "Aspect / Harmonic",
  "Aspect / Nature",
  "Aspect / Phase",
  "Aspect / Simple",
  "Aspect / Simple / Major",
  "Aspect / Simple / Minor",
  "Aspect / Simple / Specialty",
  "Body",
  "Body / Asteroid",
  "Body / Asteroid / Centaur",
  "Body / Asteroid / Main Belt",
  "Body / Asteroid / Trans-Neptunian",
  "Body / Luminary",
  "Body / Planet",
  "Body / Planet / Polarity",
  "Body / Planet / Polarity / Benefic",
  "Body / Planet / Inner",
  "Body / Planet / Inner / Personal",
  "Body / Planet / Inner / Social",
  "Body / Planet / Polarity / Malefic",
  "Body / Planet / Outer",
  "Body / Point",
  ...POINT_SUBGROUPS.map((subgroup) => `Body / Point / ${subgroup}`),
  "Daily",
  "Daily / Lunar",
  "Daily / Solar",
  "Daily / Twilight",
  "Eclipse",
  "Eclipse / Frame",
  "Eclipse / Lunar",
  "Eclipse / Phase",
  "Eclipse / Solar",
  "Sign / Transit",
  "Sign / Transit / Decan",
  "Sign / Transit / Half",
  "Lunar",
  "Lunar / Apsides",
  "Lunar / Phase",
  "Planetary",
  "Planetary / Direction",
  "Planetary / Direction / Station",
  "Planetary / Synodic",
  "Sign",
  "Sign / Dignity",
  "Sign / Zodiac",
  "Sign / Zodiac / Element",
  "Sign / Zodiac / Modality",
  "Sign / Zodiac / Polarity",
  "Temporality",
  "Temporality / Progressive",
  "Yearly",
  "Yearly / Eighths",
  "Yearly / Helios",
  "Yearly / Hexadecan",
  "Yearly / Interval",
  "Yearly / Quarters",
  "Yearly / Quarters / Equinox",
  "Yearly / Quarters / Solstice",
  "Yearly / Season",
];

/** Structural tags a view or user filters by, so Filter keeps them. */
const FILTERED_STRUCTURAL_TAGS: ReadonlySet<string> = new Set([
  "Aspect / Compound",
  "Aspect / Compound / Focal Body",
  "Aspect / Compound / Quadruple",
  "Aspect / Compound / Quintuple",
  "Aspect / Compound / Sextuple",
  "Aspect / Compound / Stellium",
  "Aspect / Compound / Triple",
  "Aspect / Simple",
  "Aspect / Simple / Major",
  "Aspect / Simple / Minor",
  "Aspect / Simple / Specialty",
  "Body / Asteroid",
  "Body / Asteroid / Centaur",
  "Body / Asteroid / Main Belt",
  "Body / Asteroid / Trans-Neptunian",
  "Body / Luminary",
  "Body / Planet",
  "Body / Point",
  ...POINT_SUBGROUPS.map((subgroup) => `Body / Point / ${subgroup}`),
  "Daily / Lunar",
  "Daily / Solar",
  "Daily / Twilight",
  "Eclipse / Lunar",
  "Eclipse / Solar",
  "Lunar / Apsides",
  "Lunar / Phase",
  "Planetary / Direction",
  "Planetary / Direction / Station",
  "Planetary / Synodic",
  "Temporality / Progressive",
  "Yearly / Eighths",
  "Yearly / Helios",
  "Yearly / Hexadecan",
  "Yearly / Interval",
  "Yearly / Quarters",
]);

/** Dignity's values belong to a planet and a sign together, so only group and sort offer them. */
const DIGNITY_VALUES: readonly string[] = [
  "Sign / Dignity / Detriment",
  "Sign / Dignity / Domicile",
  "Sign / Dignity / Exaltation",
  "Sign / Dignity / Fall",
  "Sign / Dignity / Peregrine",
];

// 🔑 Public Constants

/** A node's icon slug and note, by path. */
export const TAG_METADATA: Readonly<
  Record<string, readonly [icon: string, note: string]>
> = {
  Aspect: ["shapes", "Angles between bodies, and the patterns they form."],
  "Aspect / Compound": [
    "hexagon",
    "Patterns of three or more bodies linked by aspects.",
  ],
  "Aspect / Compound / Focal Body": [
    "crosshair",
    "The body a compound pattern points at.",
  ],
  "Aspect / Compound / Quadruple": ["square", "Patterns of four bodies."],
  "Aspect / Compound / Quintuple": ["pentagon", "Patterns of five bodies."],
  "Aspect / Compound / Sextuple": ["hexagon", "Patterns of six bodies."],
  "Aspect / Compound / Stellium": [
    "sparkles",
    "Bodies bunched together, counted by how many.",
  ],
  "Aspect / Compound / Triple": ["triangle", "Patterns of three bodies."],
  "Aspect / Harmonic": [
    "audio-waveform",
    "The harmonic of an aspect: 1 for a conjunction, 2 an opposition, 3 a trine, 4 a square, and so on.",
  ],
  "Aspect / Nature": ["scale", "Whether an aspect is hard, soft or neutral."],
  "Aspect / Nature / Hard": ["zap", "Tense aspects, such as squares."],
  "Aspect / Nature / Neutral": ["circle", "Aspects that are neither."],
  "Aspect / Nature / Soft": ["waves", "Easy aspects, such as trines."],
  "Aspect / Phase": [
    "hourglass",
    "Whether an aspect is forming, exact or dissolving.",
  ],
  "Aspect / Phase / Dissolving": [
    "arrow-up-right",
    "The moment the aspect leaves orb.",
  ],
  "Aspect / Phase / Exact": ["circle-dot", "The moment the aspect is exact."],
  "Aspect / Phase / Forming": [
    "arrow-down-left",
    "The moment the aspect enters orb.",
  ],
  "Aspect / Simple": ["triangle", "Aspects between two bodies."],
  "Aspect / Simple / Major": ["star", "The five classical aspects."],
  "Aspect / Simple / Minor": ["sparkle", "Aspects of the second rank."],
  "Aspect / Simple / Specialty": ["gem", "Rare aspects of higher harmonics."],
  Body: ["globe", "The bodies an event involves, grouped by class."],
  "Body / Asteroid": [
    "mountain",
    "Asteroids, centaurs and trans-Neptunian objects, by orbit.",
  ],
  "Body / Asteroid / Centaur": [
    "split",
    "Bodies whose orbits cross those of the giant planets.",
  ],
  "Body / Asteroid / Main Belt": [
    "circle-dashed",
    "Asteroids between Mars and Jupiter.",
  ],
  "Body / Asteroid / Trans-Neptunian": [
    "rocket",
    "Bodies orbiting beyond Neptune.",
  ],
  "Body / Luminary": ["sun-moon", "The Sun and the Moon."],
  "Body / Planet": [
    "earth",
    "The planets, by how far they reach and by tradition's fortune.",
  ],
  "Body / Planet / Inner": [
    "orbit",
    "The inner planets: the personal and social ones, Mercury to Saturn.",
  ],
  "Body / Planet / Inner / Personal": ["user", "Mercury, Venus and Mars."],
  "Body / Planet / Inner / Social": ["users", "Jupiter and Saturn."],
  "Body / Planet / Outer": ["telescope", "Uranus, Neptune and Pluto."],
  "Body / Planet / Polarity": [
    "scale",
    "Whether tradition counts a planet as fortunate or difficult.",
  ],
  "Body / Planet / Polarity / Benefic": [
    "smile",
    "The bodies tradition counts as fortunate: Venus and Jupiter.",
  ],
  "Body / Planet / Polarity / Malefic": [
    "frown",
    "The bodies tradition counts as difficult: Mars and Saturn.",
  ],
  "Body / Point": [
    "map-pin",
    "Calculated points: lunar, orbital and deep-sky, by kind.",
  ],
  ...Object.fromEntries(
    POINT_SUBGROUPS.map((subgroup) => [
      `Body / Point / ${subgroup}`,
      POINT_SUBGROUP_METADATA[subgroup],
    ]),
  ),
  Daily: ["clock", "Events that repeat every day."],
  "Daily / Lunar": ["moon", "The Moon's day: rise, zenith, set and nadir."],
  "Daily / Lunar / Moon Down": [
    "moon",
    "The Moon is below the horizon, from moonset to moonrise.",
  ],
  "Daily / Lunar / Moon Up": [
    "moon",
    "The Moon is above the horizon, from moonrise to moonset.",
  ],
  "Daily / Lunar / Nadir": ["arrow-down-to-line", "The Moon's lowest point."],
  "Daily / Lunar / Rise": ["sunrise", "The Moon crosses the horizon upward."],
  "Daily / Lunar / Set": ["sunset", "The Moon crosses the horizon downward."],
  "Daily / Lunar / Zenith": ["arrow-up-to-line", "The Moon's highest point."],
  "Daily / Solar": ["sun", "The Sun's day: rise, zenith, set and nadir."],
  "Daily / Solar / Nadir": ["arrow-down-to-line", "The Sun's lowest point."],
  "Daily / Solar / Rise": ["sunrise", "The Sun crosses the horizon upward."],
  "Daily / Solar / Set": ["sunset", "The Sun crosses the horizon downward."],
  "Daily / Solar / Zenith": ["arrow-up-to-line", "The Sun's highest point."],
  "Daily / Twilight": ["cloud-sun", "The stages between day and night."],
  Eclipse: ["eclipse", "Solar and lunar eclipses."],
  "Eclipse / Frame": ["scan", "What an eclipse is measured from."],
  "Eclipse / Frame / Geocentric": ["globe", "From the Earth's center."],
  "Eclipse / Frame / Topocentric": ["map-pin", "From the observer's place."],
  "Eclipse / Lunar": ["moon", "The Earth's shadow falls on the Moon."],
  "Eclipse / Phase": [
    "hourglass",
    "Where an eclipse is: beginning, maximum or ending.",
  ],
  "Eclipse / Solar": ["sun", "The Moon covers the Sun."],
  Lunar: ["moon", "The Moon's month and orbit."],
  "Lunar / Apsides": [
    "orbit",
    "The Moon's nearest and farthest points from the Earth.",
  ],
  "Lunar / Apsides / Apogee": [
    "arrow-up",
    "The Moon is farthest from the Earth.",
  ],
  "Lunar / Apsides / Perigee": ["arrow-down", "The Moon is nearest the Earth."],
  "Lunar / Phase": ["moon-star", "The Moon's phases through the month."],
  Planetary: ["orbit", "The planets' own cycles."],
  "Planetary / Direction": [
    "compass",
    "A planet's apparent direction against the stars.",
  ],
  "Planetary / Direction / Prograde": [
    "rotate-cw",
    "The span a planet moves forward.",
  ],
  "Planetary / Direction / Retrograde": [
    "rotate-ccw",
    "The span a planet moves backward.",
  ],
  "Planetary / Direction / Station": [
    "circle-dot",
    "The instant a planet turns from one direction to the other.",
  ],
  "Planetary / Direction / Station / Prograde": [
    "rotate-cw",
    "The planet turns to move forward.",
  ],
  "Planetary / Direction / Station / Retrograde": [
    "rotate-ccw",
    "The planet turns to move backward.",
  ],
  "Planetary / Synodic": [
    "refresh-cw",
    "The phases of Mercury, Venus and Mars in their cycles with the Sun.",
  ],
  Sign: ["star", "The signs and what they imply."],
  "Sign / Dignity": ["crown", "How strongly a planet sits in its sign."],
  "Sign / Transit": [
    "route",
    "A body moving through a sign, a decan, or a half, as an instant or a span.",
  ],
  "Sign / Transit / Decan": [
    "layers",
    "The ten-degree third of a sign a body is in.",
  ],
  "Sign / Transit / Full": [
    "log-in",
    "A body entering a whole sign or staying in it.",
  ],
  "Sign / Transit / Half": [
    "split",
    "Which half of a sign, before or after its peak at 15°, a body is in.",
  ],
  "Sign / Zodiac": ["stars", "The twelve signs of the zodiac, in order."],
  "Sign / Zodiac / Element": [
    "flame",
    "The element of a sign: fire, earth, air or water.",
  ],
  "Sign / Zodiac / Element / Air": ["wind", "Gemini, Libra and Aquarius."],
  "Sign / Zodiac / Element / Earth": [
    "mountain",
    "Taurus, Virgo and Capricorn.",
  ],
  "Sign / Zodiac / Element / Fire": ["flame", "Aries, Leo and Sagittarius."],
  "Sign / Zodiac / Element / Water": [
    "droplets",
    "Cancer, Scorpio and Pisces.",
  ],
  "Sign / Zodiac / Modality": [
    "repeat",
    "The modality of a sign: cardinal, fixed or mutable.",
  ],
  "Sign / Zodiac / Polarity": [
    "contrast",
    "The polarity of a sign: positive or negative.",
  ],
  Temporality: [
    "timer",
    "Whether an event is an instant or progresses over time.",
  ],
  "Temporality / Perfective": ["zap", "An instant in time."],
  "Temporality / Perfective / Boundary": [
    "ban",
    "A moment a span starts or ends on, or a station. Stored, but left out of the built-in views.",
  ],
  "Temporality / Progressive": [
    "hourglass",
    "Progressing over a duration of time; its tags say how long, by the largest unit it reaches.",
  ],
  "Temporality / Progressive / Centuries": [
    "landmark",
    "A hundred years or more.",
  ],
  "Temporality / Progressive / Days": ["sun", "A day to under a week."],
  "Temporality / Progressive / Decades": [
    "history",
    "Ten years to under a hundred.",
  ],
  "Temporality / Progressive / Hours": ["clock", "An hour to under a day."],
  "Temporality / Progressive / Minutes": [
    "timer",
    "A minute to under an hour.",
  ],
  "Temporality / Progressive / Months": [
    "calendar-range",
    "Thirty days to under a year of 365.",
  ],
  "Temporality / Progressive / Weeks": [
    "calendar-days",
    "A week to under thirty days.",
  ],
  "Temporality / Progressive / Years": [
    "calendar",
    "A year of 365 days to under ten years.",
  ],
  Yearly: ["sun", "The Sun's year."],
  "Yearly / Eighths": [
    "calendar-check",
    "The four days midway between a solstice and an equinox.",
  ],
  "Yearly / Helios": [
    "sun-dim",
    "The Earth's distance from the Sun: its nearest and farthest points, and the spans between.",
  ],
  "Yearly / Hexadecan": ["grid-2x2", "The sixteen divisions of the year."],
  "Yearly / Interval": [
    "ruler",
    "The sixteen spans between the year's points, each after a named point or before the next.",
  ],
  "Yearly / Quarters": [
    "calendar-clock",
    "The four turning points of the year: the solstices and equinoxes.",
  ],
  "Yearly / Quarters / Equinox": [
    "equal",
    "Day and night are of equal length.",
  ],
  "Yearly / Quarters / Solstice": [
    "sun-medium",
    "The longest and shortest days.",
  ],
  "Yearly / Season": ["leaf", "The season of the year."],
};

/** An icon by a node's last name, when its family's is vague. */
export const TAG_ICON_BY_NAME: Readonly<Record<string, string>> = {
  Advancing: "arrow-right",
  Aphelion: "arrow-up-right",
  Autumn: "leaf",
  Beginning: "circle-play",
  Brightest: "sparkles",
  Closing: "fold-horizontal",
  Conjunction: "merge",
  Dawn: "sunrise",
  Daylight: "sun",
  Detriment: "trending-down",
  Domicile: "house",
  Dusk: "sunset",
  Elongation: "move-horizontal",
  Ending: "circle-stop",
  Exaltation: "trending-up",
  Fall: "arrow-down",
  "First Quarter": "contrast",
  Full: "circle",
  Maximum: "maximize",
  Moon: "moon",
  New: "circle-dot",
  Night: "moon",
  Partial: "contrast",
  Peregrine: "compass",
  Perihelion: "arrow-down-left",
  Retreating: "arrow-left",
  Rise: "sunrise",
  "Rise and set": "sun-moon",
  Set: "sunset",
  Spring: "sprout",
  Summer: "sun",
  Sun: "sun",
  Total: "circle",
  Visibility: "eye",
  Widening: "unfold-horizontal",
  Winter: "snowflake",
};

/** Tags that Group and Sort offer and Filter does not. */
export const GROUPED_ONLY_TAGS: ReadonlySet<string> = new Set([
  ...STRUCTURAL_TAGS.filter((path) => !FILTERED_STRUCTURAL_TAGS.has(path)),
  ...DIGNITY_VALUES,
]);

/** Tags that Sort offers too, which are all but the applied ones; Group offers every tag. */
export const GROUPABLE_TAGS: ReadonlySet<string> = new Set([
  ...STRUCTURAL_TAGS,
  ...DIGNITY_VALUES,
]);

/** Paths the Filter and Select menus, Sort and the default grouping leave out; others keep all. */
export const TAG_MENU_EXCLUSIONS: Readonly<
  Record<Exclude<TagMenuFlag, "isGroupable">, readonly string[]>
> = {
  isDefaultGroup: ["Body", "Temporality"],
  isFilterable: [...GROUPED_ONLY_TAGS],
  isSelectable: [
    "Body / Planet / Polarity / Benefic",
    "Body / Planet / Polarity / Malefic",
  ],
  isSortable: [
    "Body / Planet / Polarity / Benefic",
    "Body / Planet / Polarity / Malefic",
  ],
};

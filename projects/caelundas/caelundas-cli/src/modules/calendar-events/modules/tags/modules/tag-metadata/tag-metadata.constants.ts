import { POINT_SUBGROUPS } from "../../../tag-paths/tag-dimensions.constants";
import { tagSlugPath } from "../../tags.utilities";

import { POINT_SUBGROUP_METADATA } from "./tag-metadata-notes.constants";

import type { TagMenuFlag } from "../../tags.types";

// 🔐 Private Constants

// A tag an event carries is filtered and grouped by, as a leaf too, but not sorted by: Sort does not offer it.
// A structural tag no event carries, a parent such as Zodiac or Major, is only grouped
// and sorted by, and Filter leaves it out, unless a view filters by it.

/** Tags no event carries, only parents of ones that do; roots included. */
const STRUCTURAL_TAGS: readonly string[] = [
  "aspect",
  "aspect_compound",
  "aspect_compound_focal-body",
  "aspect_compound_quadruple",
  "aspect_compound_quintuple",
  "aspect_compound_sextuple",
  "aspect_compound_stellium",
  "aspect_compound_triple",
  "aspect_harmonic",
  "aspect_nature",
  "aspect_phase",
  "aspect_simple",
  "aspect_simple_declination",
  "aspect_simple_major",
  "aspect_simple_minor",
  "aspect_simple_specialty",
  "body",
  "body_asteroid",
  "body_asteroid_centaur",
  "body_asteroid_main-belt",
  "body_asteroid_trans-neptunian",
  "body_luminary",
  "body_planet",
  "body_planet_polarity",
  "body_planet_polarity_benefic",
  "body_planet_inner",
  "body_planet_inner_personal",
  "body_planet_inner_social",
  "body_planet_polarity_malefic",
  "body_planet_outer",
  "body_point",
  ...POINT_SUBGROUPS.map((subgroup) =>
    tagSlugPath(["Body", "Point", subgroup]),
  ),
  "daily",
  "daily_lunar",
  "daily_solar",
  "daily_twilight",
  "eclipse",
  "eclipse_frame",
  "eclipse_lunar",
  "eclipse_phase",
  "eclipse_solar",
  "sign_transit",
  "sign_transit_decan",
  "sign_transit_half",
  "lunar",
  "lunar_apsides",
  "lunar_phase",
  "planetary",
  "planetary_direction",
  "planetary_direction_station",
  "planetary_synodic",
  "sign",
  "sign_dignity",
  "sign_zodiac",
  "sign_zodiac_element",
  "sign_zodiac_modality",
  "sign_zodiac_polarity",
  "temporality",
  "temporality_progressive",
  "yearly",
  "yearly_eighths",
  "yearly_helios",
  "yearly_hexadecan",
  "yearly_interval",
  "yearly_light",
  "yearly_quarters",
  "yearly_quarters_equinox",
  "yearly_quarters_solstice",
  "yearly_season",
  "yearly_wheel",
];

/** Structural tags a view or user filters by, so Filter keeps them. */
const FILTERED_STRUCTURAL_TAGS: ReadonlySet<string> = new Set([
  "aspect_compound",
  "aspect_compound_focal-body",
  "aspect_compound_quadruple",
  "aspect_compound_quintuple",
  "aspect_compound_sextuple",
  "aspect_compound_stellium",
  "aspect_compound_triple",
  "aspect_simple",
  "aspect_simple_declination",
  "aspect_simple_major",
  "aspect_simple_minor",
  "aspect_simple_specialty",
  "body_asteroid",
  "body_asteroid_centaur",
  "body_asteroid_main-belt",
  "body_asteroid_trans-neptunian",
  "body_luminary",
  "body_planet",
  "body_point",
  ...POINT_SUBGROUPS.map((subgroup) =>
    tagSlugPath(["Body", "Point", subgroup]),
  ),
  "daily_lunar",
  "daily_solar",
  "daily_twilight",
  "eclipse_lunar",
  "eclipse_solar",
  "lunar_apsides",
  "lunar_phase",
  "planetary_direction",
  "planetary_direction_station",
  "planetary_synodic",
  "temporality_progressive",
  "yearly_eighths",
  "yearly_helios",
  "yearly_hexadecan",
  "yearly_interval",
  "yearly_light",
  "yearly_quarters",
  "yearly_wheel",
]);

/** Dignity's values belong to a planet and a sign together, so only group and sort offer them. */
const DIGNITY_VALUES: readonly string[] = [
  "sign_dignity_detriment",
  "sign_dignity_domicile",
  "sign_dignity_exaltation",
  "sign_dignity_fall",
  "sign_dignity_peregrine",
];

// 🔑 Public Constants

/** A node's icon slug and note, by slug path. */
export const TAG_METADATA: Readonly<
  Record<string, readonly [icon: string, note: string]>
> = {
  aspect: ["shapes", "Angles between bodies, and the patterns they form."],
  aspect_compound: [
    "hexagon",
    "Patterns of three or more bodies linked by aspects.",
  ],
  "aspect_compound_focal-body": [
    "crosshair",
    "The body a compound pattern points at.",
  ],
  aspect_compound_quadruple: ["square", "Patterns of four bodies."],
  aspect_compound_quintuple: ["pentagon", "Patterns of five bodies."],
  aspect_compound_sextuple: ["hexagon", "Patterns of six bodies."],
  aspect_compound_stellium: [
    "sparkles",
    "Bodies bunched together, counted by how many.",
  ],
  aspect_compound_triple: ["triangle", "Patterns of three bodies."],
  aspect_harmonic: [
    "audio-waveform",
    "The harmonic of an aspect: 1 for a conjunction, 2 an opposition, 3 a trine, 4 a square, and so on.",
  ],
  aspect_nature: ["scale", "Whether an aspect is hard, soft or neutral."],
  aspect_nature_hard: ["zap", "Tense aspects, such as squares."],
  aspect_nature_neutral: ["circle", "Aspects that are neither."],
  aspect_nature_soft: ["waves", "Easy aspects, such as trines."],
  aspect_phase: [
    "hourglass",
    "Whether an aspect is forming, exact or dissolving.",
  ],
  aspect_phase_dissolving: [
    "arrow-up-right",
    "The moment the aspect leaves orb.",
  ],
  aspect_phase_exact: ["circle-dot", "The moment the aspect is exact."],
  aspect_phase_forming: [
    "arrow-down-left",
    "The moment the aspect enters orb.",
  ],
  aspect_simple: ["triangle", "Aspects between two bodies."],
  aspect_simple_declination: [
    "move-vertical",
    "Aspects of declination, north and south of the equator.",
  ],
  aspect_simple_major: ["star", "The five classical aspects."],
  aspect_simple_minor: ["sparkle", "Aspects of the second rank."],
  aspect_simple_specialty: ["gem", "Rare aspects of higher harmonics."],
  body: ["globe", "The bodies an event involves, grouped by class."],
  body_asteroid: [
    "mountain",
    "Asteroids, centaurs and trans-Neptunian objects, by orbit.",
  ],
  body_asteroid_centaur: [
    "split",
    "Bodies whose orbits cross those of the giant planets.",
  ],
  "body_asteroid_main-belt": [
    "circle-dashed",
    "Asteroids between Mars and Jupiter.",
  ],
  "body_asteroid_trans-neptunian": [
    "rocket",
    "Bodies orbiting beyond Neptune.",
  ],
  body_luminary: ["sun-moon", "The Sun and the Moon."],
  body_planet: [
    "earth",
    "The planets, by how far they reach and by tradition's fortune.",
  ],
  body_planet_inner: [
    "orbit",
    "The inner planets: the personal and social ones, Mercury to Saturn.",
  ],
  body_planet_inner_personal: ["user", "Mercury, Venus and Mars."],
  body_planet_inner_social: ["users", "Jupiter and Saturn."],
  body_planet_outer: ["telescope", "Uranus, Neptune and Pluto."],
  body_planet_polarity: [
    "scale",
    "Whether tradition counts a planet as fortunate or difficult.",
  ],
  body_planet_polarity_benefic: [
    "smile",
    "The bodies tradition counts as fortunate: Venus and Jupiter.",
  ],
  body_planet_polarity_malefic: [
    "frown",
    "The bodies tradition counts as difficult: Mars and Saturn.",
  ],
  body_point: [
    "map-pin",
    "Calculated points: lunar, orbital and deep-sky, by kind.",
  ],
  ...Object.fromEntries(
    POINT_SUBGROUPS.map((subgroup) => [
      tagSlugPath(["Body", "Point", subgroup]),
      POINT_SUBGROUP_METADATA[subgroup],
    ]),
  ),
  daily: ["clock", "Events that repeat every day."],
  daily_lunar: ["moon", "The Moon's day: rise, zenith, set and nadir."],
  "daily_lunar_moon-down": [
    "moon",
    "The Moon is below the horizon, from moonset to moonrise.",
  ],
  "daily_lunar_moon-up": [
    "moon",
    "The Moon is above the horizon, from moonrise to moonset.",
  ],
  daily_lunar_nadir: ["arrow-down-to-line", "The Moon's lowest point."],
  daily_lunar_rise: ["sunrise", "The Moon crosses the horizon upward."],
  daily_lunar_set: ["sunset", "The Moon crosses the horizon downward."],
  daily_lunar_zenith: ["arrow-up-to-line", "The Moon's highest point."],
  daily_solar: ["sun", "The Sun's day: rise, zenith, set and nadir."],
  daily_solar_nadir: ["arrow-down-to-line", "The Sun's lowest point."],
  daily_solar_rise: ["sunrise", "The Sun crosses the horizon upward."],
  daily_solar_set: ["sunset", "The Sun crosses the horizon downward."],
  daily_solar_zenith: ["arrow-up-to-line", "The Sun's highest point."],
  daily_twilight: ["cloud-sun", "The stages between day and night."],
  eclipse: ["eclipse", "Solar and lunar eclipses."],
  eclipse_frame: ["scan", "What an eclipse is measured from."],
  eclipse_frame_geocentric: ["globe", "From the Earth's center."],
  eclipse_frame_topocentric: ["map-pin", "From the observer's place."],
  eclipse_lunar: ["moon", "The Earth's shadow falls on the Moon."],
  eclipse_phase: [
    "hourglass",
    "Where an eclipse is: beginning, maximum or ending.",
  ],
  eclipse_solar: ["sun", "The Moon covers the Sun."],
  lunar: ["moon", "The Moon's month and orbit."],
  lunar_apsides: [
    "orbit",
    "The Moon's nearest and farthest points from the Earth.",
  ],
  lunar_apsides_apogee: ["arrow-up", "The Moon is farthest from the Earth."],
  lunar_apsides_perigee: ["arrow-down", "The Moon is nearest the Earth."],
  lunar_phase: ["moon-star", "The Moon's phases through the month."],
  planetary: ["orbit", "The planets' own cycles."],
  planetary_direction: [
    "compass",
    "A planet's apparent direction against the stars.",
  ],
  planetary_direction_prograde: [
    "rotate-cw",
    "The span a planet moves forward.",
  ],
  planetary_direction_retrograde: [
    "rotate-ccw",
    "The span a planet moves backward.",
  ],
  planetary_direction_station: [
    "circle-dot",
    "The instant a planet turns from one direction to the other.",
  ],
  planetary_direction_station_prograde: [
    "rotate-cw",
    "The planet turns to move forward.",
  ],
  planetary_direction_station_retrograde: [
    "rotate-ccw",
    "The planet turns to move backward.",
  ],
  planetary_synodic: [
    "refresh-cw",
    "The phases of Mercury, Venus and Mars in their cycles with the Sun.",
  ],
  sign: ["star", "The signs and what they imply."],
  sign_dignity: ["crown", "How strongly a planet sits in its sign."],
  sign_transit: [
    "route",
    "A body moving through a sign, a decan, or a half, as an instant or a span.",
  ],
  sign_transit_decan: [
    "layers",
    "The ten-degree third of a sign a body is in.",
  ],
  sign_transit_full: [
    "log-in",
    "A body entering a whole sign or staying in it.",
  ],
  sign_transit_half: [
    "split",
    "Which half of a sign, before or after its peak at 15°, a body is in.",
  ],
  sign_zodiac: ["stars", "The twelve signs of the zodiac, in order."],
  sign_zodiac_element: [
    "flame",
    "The element of a sign: fire, earth, air or water.",
  ],
  sign_zodiac_element_air: ["wind", "Gemini, Libra and Aquarius."],
  sign_zodiac_element_earth: ["mountain", "Taurus, Virgo and Capricorn."],
  sign_zodiac_element_fire: ["flame", "Aries, Leo and Sagittarius."],
  sign_zodiac_element_water: ["droplets", "Cancer, Scorpio and Pisces."],
  sign_zodiac_modality: [
    "repeat",
    "The modality of a sign: cardinal, fixed or mutable.",
  ],
  sign_zodiac_polarity: [
    "contrast",
    "The polarity of a sign: positive or negative.",
  ],
  temporality: [
    "timer",
    "Whether an event is an instant or progresses over time.",
  ],
  temporality_perfective: ["zap", "An instant in time."],
  temporality_perfective_boundary: [
    "ban",
    "A moment a span starts or ends on, or a station. Stored, but left out of the built-in views.",
  ],
  temporality_progressive: [
    "hourglass",
    "Progressing over a duration of time; its tags say how long, by the largest unit it reaches.",
  ],
  temporality_progressive_centuries: ["landmark", "A hundred years or more."],
  temporality_progressive_days: ["sun", "A day to under a week."],
  temporality_progressive_decades: ["history", "Ten years to under a hundred."],
  temporality_progressive_hours: ["clock", "An hour to under a day."],
  temporality_progressive_minutes: ["timer", "A minute to under an hour."],
  temporality_progressive_months: [
    "calendar-range",
    "Thirty days to under a year of 365.",
  ],
  temporality_progressive_weeks: [
    "calendar-days",
    "A week to under thirty days.",
  ],
  temporality_progressive_years: [
    "calendar",
    "A year of 365 days to under ten years.",
  ],
  yearly: ["sun", "The Sun's year."],
  yearly_eighths: [
    "calendar-check",
    "The four days midway between a solstice and an equinox.",
  ],
  yearly_helios: [
    "sun-dim",
    "The Earth's distance from the Sun: its nearest and farthest points, and the spans between.",
  ],
  yearly_hexadecan: ["grid-2x2", "The sixteen divisions of the year."],
  yearly_interval: [
    "ruler",
    "The sixteen spans between the year's points, each after a named point or before the next.",
  ],
  yearly_light: [
    "lightbulb",
    "The half years by daylight: growing or shrinking days, longer or shorter than nights.",
  ],
  yearly_quarters: [
    "calendar-clock",
    "The four turning points of the year: the solstices and equinoxes.",
  ],
  yearly_quarters_equinox: ["equal", "Day and night are of equal length."],
  yearly_quarters_solstice: ["sun-medium", "The longest and shortest days."],
  yearly_season: ["leaf", "The season of the year."],
  yearly_wheel: [
    "ship-wheel",
    "The eight spans between neighboring named points of the year.",
  ],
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
  isDefaultGroup: ["body", "temporality"],
  isFilterable: [...GROUPED_ONLY_TAGS],
  isSelectable: [
    "body_planet_polarity_benefic",
    "body_planet_polarity_malefic",
  ],
  isSortable: ["body_planet_polarity_benefic", "body_planet_polarity_malefic"],
};

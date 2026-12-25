import _ from "lodash";

import {
  SOLAR_INTERVAL_NAMES,
  SOLAR_WHEEL_NAMES,
} from "../../../../../perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle.constants";
import {
  DURATION_UNITS,
  SYNODIC_STAGE_BY_PHASE,
} from "../../../attribute-paths/attribute-values.constants";

import { PHASE_NOTES, STAGE_NOTES } from "./attribute-metadata-notes.constants";
import {
  byLastWord,
  family,
  field,
  rows,
} from "./attribute-metadata.utilities";

import type {
  AttributeDefinition,
  AttributeFieldDefinition,
} from "../../attributes.types";

// 🔐 Private Constants

/** Each synodic stage with its icon, in the order a cycle reaches it. */
const SYNODIC_STAGES: readonly (readonly [string, string])[] = [
  ["Conjunction", "merge"],
  ["Rise and Set", "sun-moon"],
  ["Visibility", "eye"],
  ["Widening", "unfold-horizontal"],
  ["Elongation", "move-horizontal"],
  ["Brightest", "sparkles"],
  ["Opposition", "refresh-cw"],
  ["Closing", "fold-horizontal"],
];

const MOON_PHASE_NOTES: readonly (readonly [string, string])[] = [
  ["New", "The Moon is between the Earth and the Sun, dark."],
  ["Waxing Crescent", "A thin crescent, growing from new."],
  ["First Quarter", "Half the Moon is lit, waxing."],
  ["Waxing Gibbous", "More than half lit, growing to full."],
  ["Full", "The whole face of the Moon is lit."],
  ["Waning Gibbous", "More than half lit, shrinking from full."],
  ["Last Quarter", "Half the Moon is lit, waning."],
  ["Waning Crescent", "A thin crescent, shrinking to new."],
];

const SEASONS: readonly (readonly [string, string, string])[] = [
  [
    "Spring",
    "sprout",
    "The season from the spring equinox to the summer solstice.",
  ],
  [
    "Summer",
    "sun",
    "The season from the summer solstice to the autumn equinox.",
  ],
  [
    "Autumn",
    "leaf",
    "The season from the autumn equinox to the winter solstice.",
  ],
  [
    "Winter",
    "snowflake",
    "The season from the winter solstice to the spring equinox.",
  ],
];

const HEXADECANS: readonly (readonly [string, number])[] = [
  ["First", 1],
  ["Third", 3],
  ["Fifth", 5],
  ["Seventh", 7],
  ["Ninth", 9],
  ["Eleventh", 11],
  ["Thirteenth", 13],
  ["Fifteenth", 15],
];

const YEAR_EVENTS: readonly AttributeDefinition[] = [
  ...family(
    "lightbulb",
    [
      ["Brightening", "Days are growing longer."],
      ["Brighter", "Days are longer than nights."],
      ["Darkening", "Days are growing shorter."],
      ["Darker", "Nights are longer than days."],
    ],
    "Halves",
  ),
  ...rows(
    [
      [
        "Vernal Equinox",
        "equal",
        "Day and night are equal, as the year turns toward summer.",
      ],
      ["Summer Solstice", "sun-medium", "The longest day of the year."],
      [
        "Autumnal Equinox",
        "equal",
        "Day and night are equal, as the year turns toward winter.",
      ],
      ["Winter Solstice", "sun-medium", "The shortest day of the year."],
      ...SEASONS.map(
        ([season, icon, note]) => [`${season} Season`, icon, note] as const,
      ),
    ],
    "Quarters",
  ),
  ...family(
    "calendar-check",
    [
      ["Imbolc", "Midway from the winter solstice to the spring equinox."],
      ["Beltane", "Midway from the spring equinox to the summer solstice."],
      ["Lammas", "Midway from the summer solstice to the autumn equinox."],
      ["Samhain", "Midway from the autumn equinox to the winter solstice."],
    ],
    "Eighths",
  ),
  ...family(
    "ship-wheel",

    SOLAR_WHEEL_NAMES.map((name) => [
      name,
      `The span from ${name.replace(" to ", " to the point of ")}.`,
    ]),
    "Wheel Eighths",
  ),
  ...family(
    "grid-2x2",

    HEXADECANS.map(([name, sixteenths]) => [
      `${name} Hexadecan`,
      `The point ${String(sixteenths)}/16 of the way round the year.`,
    ]),
    "Hexadecans",
  ),
  ...family(
    "ruler",

    SOLAR_INTERVAL_NAMES.map((name) => [
      name,
      name.startsWith("Post-")
        ? `From ${name.slice(5)} to the hexadecan after it.`
        : `From the hexadecan before ${name.slice(4)} to it.`,
    ]),
    "Wheel Sixteenths",
  ),
];

const SYNODIC_PHASES: readonly AttributeDefinition[] = SYNODIC_STAGES.flatMap(
  ([stage]) =>
    family(
      byLastWord({
        Brightest: "sparkles",
        Closing: "fold-horizontal",
        Conjunction: "merge",
        Elongation: "move-horizontal",
        Opposition: "refresh-cw",
        Rise: "sunrise",
        Set: "sunset",
        Visibility: "eye",
        Widening: "unfold-horizontal",
      }),
      Object.entries(PHASE_NOTES).filter(
        ([phase]) => SYNODIC_STAGE_BY_PHASE[phase.toLowerCase()] === stage,
      ),
      stage,
    ),
);

const DURATION_ROWS: Readonly<Record<string, readonly [string, string]>> = {
  Centuries: ["landmark", "A hundred years or more."],
  Days: ["sun", "A day to under a week."],
  Decades: ["history", "Ten years to under a hundred."],
  Hours: ["clock", "An hour to under a day."],
  Minutes: ["timer", "A minute to under an hour."],
  Months: ["calendar-range", "Thirty days to under a year of 365."],
  Weeks: ["calendar-days", "A week to under thirty days."],
  Years: ["calendar", "A year of 365 days to under ten years."],
};

// 🔑 Public Constants

/** The fields of an event's own times, under the Event root. */
export const EVENT_TIME_FIELDS: readonly AttributeFieldDefinition[] = [
  field(
    "Event",
    [
      "Temporality",
      "timer",
      "Whether an event is an instant or progresses over time.",
    ],
    rows([
      ["Perfective", "zap", "An instant in time."],
      [
        "Boundary",
        "ban",
        "A moment a span starts or ends on, or a station. Stored, but left out of the built-in views.",
      ],
      [
        "Progressive",
        "hourglass",
        "Progressing over a duration of time; its attributes say how long, by the largest unit it reaches.",
      ],
    ]),
  ),
  field(
    "Event",
    [
      "Duration",
      "timer-reset",
      "How long an event lasts, by the largest unit it reaches.",
    ],
    rows(
      DURATION_UNITS.map(
        ([unit]) => [unit, ...(DURATION_ROWS[unit] ?? ["", ""])] as const,
      ),
    ),
  ),
];

/** The fields under the Solar to Time headings. */
export const CYCLE_FIELDS: readonly AttributeFieldDefinition[] = [
  field(
    "Solar",
    ["Year Division", "divide", "How finely the Sun's year is cut."],
    rows([
      [
        "Halves",
        "lightbulb",
        "The half years by daylight: growing or shrinking days, longer or shorter than nights.",
      ],
      [
        "Quarters",
        "calendar-clock",
        "The four turning points of the year: the solstices and equinoxes.",
      ],
      [
        "Eighths",
        "calendar-check",
        "The four days midway between a solstice and an equinox.",
      ],
      [
        "Wheel Eighths",
        "ship-wheel",
        "The eight spans between neighboring named points of the year.",
      ],
      ["Hexadecans", "grid-2x2", "The sixteen divisions of the year."],
      [
        "Wheel Sixteenths",
        "ruler",
        "The sixteen spans between the year's points, each after a named point or before the next.",
      ],
    ]),
  ),
  field(
    "Solar",
    ["Year Event", "calendar-heart", "A point or span of the Sun's year."],
    YEAR_EVENTS,
  ),
  field("Solar", ["Season", "leaf", "The season of the year."], rows(SEASONS)),
  field(
    "Solar",
    [
      "Solar Apsis",
      "sun-dim",
      "The Earth's distance from the Sun: its nearest and farthest points, and the spans between.",
    ],
    rows([
      ["Perihelion", "arrow-down-left", "The Earth is nearest the Sun."],
      ["Aphelion", "arrow-up-right", "The Earth is farthest from the Sun."],
      ["Advancing", "arrow-right", "The Earth is drawing nearer the Sun."],
      [
        "Retreating",
        "arrow-left",
        "The Earth is drawing farther from the Sun.",
      ],
    ]),
  ),
  field(
    "Lunar",
    ["Moon Phase", "moon-star", "The Moon's phases through the month."],
    family(
      (name) =>
        ({ "First Quarter": "contrast", Full: "circle", New: "circle-dot" })[
          name
        ] ?? "moon-star",
      MOON_PHASE_NOTES,
    ),
  ),
  field(
    "Lunar",
    [
      "Lunar Apsis",
      "orbit",
      "The Moon's nearest and farthest points from the Earth.",
    ],
    rows([
      ["Perigee", "arrow-down", "The Moon is nearest the Earth."],
      ["Apogee", "arrow-up", "The Moon is farthest from the Earth."],
      ["Advancing", "arrow-right", "The Moon is drawing nearer the Earth."],
      [
        "Retreating",
        "arrow-left",
        "The Moon is drawing farther from the Earth.",
      ],
    ]),
  ),
  field(
    "Terrestrial",
    ["Solar Day", "sun", "The Sun's day: rise, zenith, set and nadir."],
    rows([
      ["Sunrise", "sunrise", "The Sun crosses the horizon upward."],
      ["Solar Zenith", "arrow-up-to-line", "The Sun's highest point."],
      ["Sunset", "sunset", "The Sun crosses the horizon downward."],
      ["Solar Nadir", "arrow-down-to-line", "The Sun's lowest point."],
      ["Daylight", "sun", "The Sun is above the horizon."],
      ["Night", "moon", "The Sun is more than 18° below the horizon."],
    ]),
  ),
  field(
    "Terrestrial",
    ["Lunar Day", "moon", "The Moon's day: rise, zenith, set and nadir."],
    rows([
      ["Moonrise", "sunrise", "The Moon crosses the horizon upward."],
      ["Lunar Zenith", "arrow-up-to-line", "The Moon's highest point."],
      ["Moonset", "sunset", "The Moon crosses the horizon downward."],
      ["Lunar Nadir", "arrow-down-to-line", "The Moon's lowest point."],
      [
        "Moon Up",
        "moon",
        "The Moon is above the horizon, from moonrise to moonset.",
      ],
      [
        "Moon Down",
        "moon",
        "The Moon is below the horizon, from moonset to moonrise.",
      ],
    ]),
  ),
  field(
    "Terrestrial",
    ["Twilight", "cloud-sun", "The stages between day and night."],
    rows([
      [
        "Astronomical Dawn",
        "sunrise",
        "The Sun is 18° below the horizon, rising: the sky begins to lighten.",
      ],
      [
        "Nautical Dawn",
        "sunrise",
        "The Sun is 12° below the horizon, rising: the horizon shows at sea.",
      ],
      [
        "Civil Dawn",
        "sunrise",
        "The Sun is 6° below the horizon, rising: light enough to see outdoors.",
      ],
      [
        "Civil Dusk",
        "sunset",
        "The Sun is 6° below the horizon, setting: lights are needed outdoors.",
      ],
      [
        "Nautical Dusk",
        "sunset",
        "The Sun is 12° below the horizon, setting: the sea horizon fades.",
      ],
      [
        "Astronomical Dusk",
        "sunset",
        "The Sun is 18° below the horizon, setting: the sky is fully dark.",
      ],
      [
        "Astronomical Twilight",
        "cloud-sun",
        "The span between 18° and 12° below the horizon.",
      ],
      [
        "Nautical Twilight",
        "cloud-sun",
        "The span between 12° and 6° below the horizon.",
      ],
    ]),
  ),
  field(
    "Planetary",
    [
      "Direction",
      "compass",
      "A planet's apparent direction against the stars.",
    ],
    rows([
      ["Retrograde", "rotate-ccw", "The span a planet moves backward."],
      ["Prograde", "rotate-cw", "The span a planet moves forward."],
    ]),
  ),
  field(
    "Planetary",
    [
      "Station",
      "circle-dot",
      "The instant a planet turns from one direction to the other.",
    ],
    rows([
      [
        "Stations Retrograde",
        "rotate-ccw",
        "The planet turns to move backward.",
      ],
      ["Stations Prograde", "rotate-cw", "The planet turns to move forward."],
    ]),
  ),
  field(
    "Planetary",
    [
      "Synodic Cycle",
      "refresh-cw",
      "Whose cycle of visibility with the Sun a phase belongs to.",
    ],
    family("refresh-cw", [
      ["Mercurian", "Mercury's cycle of visibility with the Sun."],
      ["Venusian", "Venus's cycle of visibility with the Sun."],
      ["Martian", "Mars's cycle of visibility with the Sun."],
    ]),
  ),
  field(
    "Planetary",
    [
      "Synodic Stage",
      "milestone",
      "The stage of a planet's cycle with the Sun.",
    ],
    rows(
      SYNODIC_STAGES.map(
        ([stage, icon]) => [stage, icon, STAGE_NOTES[stage] ?? ""] as const,
      ),
    ),
  ),
  field(
    "Planetary",
    ["Synodic Phase", "locate", "The phase of a planet's cycle with the Sun."],
    SYNODIC_PHASES,
  ),
  field(
    "Eclipse",
    ["Eclipse", "eclipse", "Solar and lunar eclipses."],
    rows([
      ["Solar Eclipse", "sun", "The Moon covers the Sun."],
      ["Lunar Eclipse", "moon", "The Earth's shadow falls on the Moon."],
    ]),
  ),
  field(
    "Eclipse",
    ["Eclipse Type", "blend", "How much of the Sun or Moon is covered."],
    rows([
      ["Total", "circle", "The whole Sun or Moon is covered."],
      [
        "Annular",
        "sun",
        "The Moon is too far to cover the Sun, leaving a ring.",
      ],
      [
        "Hybrid",
        "sun",
        "The eclipse shifts between annular and total along its path.",
      ],
      ["Partial", "contrast", "Only part of the Sun or Moon is covered."],
      [
        "Penumbral",
        "moon",
        "The Moon passes through the outer edge of the Earth's shadow.",
      ],
    ]),
  ),
  field(
    "Eclipse",
    ["Eclipse Frame", "scan", "What an eclipse is measured from."],
    rows([
      ["Geocentric", "globe", "From the Earth's center."],
      ["Topocentric", "map-pin", "From the observer's place."],
    ]),
  ),
  field(
    "Eclipse",
    [
      "Eclipse Stage",
      "hourglass",
      "Where an eclipse is: beginning, maximum or ending.",
    ],
    rows([
      ["Beginning", "circle-play", "The eclipse begins."],
      ["Maximum", "maximize", "The eclipse is at its greatest."],
      ["Ending", "circle-stop", "The eclipse ends."],
    ]),
  ),
];

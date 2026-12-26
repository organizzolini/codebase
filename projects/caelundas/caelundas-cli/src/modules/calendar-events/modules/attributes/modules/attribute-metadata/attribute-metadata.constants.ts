import _ from "lodash";

import { declinationAspects } from "../../../../../perfective/modules/aspects/aspects.constants";
import { MINIMUM_STELLIUM_BODIES } from "../../../../../perfective/modules/aspects/modules/composite-aspects/modules/stellium/stellium.constants";
import {
  symbolByQuadrupleAspect,
  symbolByQuintupleAspect,
  symbolBySextupleAspect,
  symbolByStellium,
  symbolByTripleAspect,
} from "../../../../../perfective/modules/aspects/symbol-aspects.constants";
import {
  ELEMENT_BY_SIGN,
  MODALITY_BY_SIGN,
} from "../../../attribute-paths/attribute-values.constants";

import {
  CYCLE_FIELDS,
  EVENT_TIME_FIELDS,
} from "./attribute-metadata-cycles.constants";
import {
  ASPECT_NOTES,
  EVENT_TYPES,
  HARMONIC_NOTES,
  PATTERN_NOTES,
  SIGN_FIGURES,
} from "./attribute-metadata-notes.constants";
import { family, field, noted, rows } from "./attribute-metadata.utilities";

import type { Sign } from "../../../../../ephemeris/ephemeris.types";
import type { AttributeFieldDefinition } from "../../attributes.types";

// 🔐 Private Constants

const ZODIAC: readonly Sign[] = [
  "aries",
  "taurus",
  "gemini",
  "cancer",
  "leo",
  "virgo",
  "libra",
  "scorpio",
  "sagittarius",
  "capricorn",
  "aquarius",
  "pisces",
];

const EVENT_SUBTYPES = rows([
  [
    "Sign Transit",
    "route",
    "A body moving through a sign, a decan, or a half, as an instant or a span.",
  ],
  ["Simple Aspect", "triangle", "Aspects between two bodies."],
  [
    "Compound Aspect",
    "hexagon",
    "Patterns of three or more bodies linked by aspects.",
  ],
  ["Direction", "compass", "A planet's apparent direction against the stars."],
  [
    "Synodic Phase",
    "refresh-cw",
    "The phases of Mercury, Venus and Mars in their cycles with the Sun.",
  ],
  ["Solar Year", "sun", "The Sun's year."],
  [
    "Solar Apsis",
    "sun-dim",
    "The Earth's distance from the Sun: its nearest and farthest points, and the spans between.",
  ],
  ["Lunar Phase", "moon-star", "The Moon's phases through the month."],
  [
    "Lunar Apsis",
    "orbit",
    "The Moon's nearest and farthest points from the Earth.",
  ],
  ["Solar Day", "sun", "The Sun's day: rise, zenith, set and nadir."],
  ["Lunar Day", "moon", "The Moon's day: rise, zenith, set and nadir."],
  ["Twilight", "cloud-sun", "The stages between day and night."],
  ["Eclipse", "eclipse", "Solar and lunar eclipses."],
]);

const ASPECT_RANKS = [
  [
    "Major",
    "star",
    "The five classical aspects.",
    ["conjunct", "sextile", "square", "trine", "opposite"],
  ],
  [
    "Minor",
    "sparkle",
    "Aspects of the second rank.",
    ["semisextile", "semisquare", "sesquiquadrate", "quincunx"],
  ],
  [
    "Specialty",
    "gem",
    "Rare aspects of higher harmonics.",
    [
      "undecile",
      "decile",
      "novile",
      "septile",
      "quintile",
      "tredecile",
      "biquintile",
    ],
  ],
] as const;

const DECLINATION: readonly [string, string, string] = [
  "Declination",
  "move-vertical",
  "Aspects of declination, north and south of the equator.",
];

const DECLINATION_NOTES: Readonly<Record<string, string>> = {
  Contraparallel: "Declinations equal and opposite: acts like an opposition.",
  Parallel: "Equal declinations: acts like a conjunction.",
};

const COMPOUND_PATTERNS = [
  ["Triple", "triangle", symbolByTripleAspect],
  ["Quadruple", "square", symbolByQuadrupleAspect],
  ["Quintuple", "pentagon", symbolByQuintupleAspect],
  ["Sextuple", "hexagon", symbolBySextupleAspect],
] as const;

const SIZE_ICONS: Readonly<Record<number, string>> = {
  3: "triangle",
  4: "square",
  5: "pentagon",
  6: "hexagon",
};

const COMPOUND_SIZES = Array.from(
  { length: Object.keys(symbolByStellium).length },
  (_value, index) => index + MINIMUM_STELLIUM_BODIES,
);

/** The fields under the Aspect heading; the service names the focal bodies. */
const ASPECT_FIELDS: readonly AttributeFieldDefinition[] = [
  field(
    "Aspect",
    ["Simple Aspect", "triangle", "Aspects between two bodies."],
    [
      ...ASPECT_RANKS.flatMap(([rank, icon, , names]) =>
        family(icon, noted(names, ASPECT_NOTES), rank),
      ),
      ...family(
        DECLINATION[1],
        noted(declinationAspects, DECLINATION_NOTES),
        DECLINATION[0],
      ),
    ],
  ),
  field(
    "Aspect",
    [
      "Aspect Rank",
      "medal",
      "How much weight tradition gives a simple aspect.",
    ],
    rows([
      ...ASPECT_RANKS.map(([rank, icon, note]) => [rank, icon, note] as const),
      DECLINATION,
    ]),
  ),
  field(
    "Aspect",
    [
      "Compound Aspect",
      "hexagon",
      "Patterns of three or more bodies linked by aspects.",
    ],
    [
      ...COMPOUND_PATTERNS.flatMap(([size, icon, patterns]) =>
        family(icon, noted(Object.keys(patterns), PATTERN_NOTES), size),
      ),
      ...family(
        "sparkles",
        [["Stellium", "Bodies bunched together, counted by how many."]],
        "Any Size",
      ),
    ],
  ),
  field(
    "Aspect",
    ["Compound Size", "hash", "How many bodies a compound pattern links."],
    rows(
      COMPOUND_SIZES.map(
        (size) =>
          [
            `${String(size)} Bodies`,
            SIZE_ICONS[size] ?? "sparkles",
            `Patterns of ${String(size)} bodies.`,
          ] as const,
      ),
    ),
  ),
  field(
    "Aspect",
    ["Focal Body", "crosshair", "The body a compound pattern points at."],
    [],
  ),
  field(
    "Aspect",
    ["Aspect Nature", "scale", "Whether an aspect is hard, soft or neutral."],
    rows([
      ["Hard", "zap", "Tense aspects, such as squares."],
      ["Soft", "waves", "Easy aspects, such as trines."],
      ["Neutral", "circle", "Aspects that are neither."],
    ]),
  ),
  field(
    "Aspect",
    [
      "Harmonic",
      "audio-waveform",
      "The harmonic of an aspect: 1 for a conjunction, 2 an opposition, 3 a trine, 4 a square, and so on.",
    ],
    family(
      "audio-waveform",

      HARMONIC_NOTES.map(([ordinal, note], index) => [
        `Harmonic ${String(index + 1)}`,
        `The aspects of the ${ordinal} harmonic: ${note}.`,
      ]),
    ),
  ),
  field(
    "Aspect",
    [
      "Aspect Stage",
      "hourglass",
      "Whether an aspect is forming, exact or dissolving.",
    ],
    rows([
      ["Forming", "arrow-down-left", "The moment the aspect enters orb."],
      ["Exact", "circle-dot", "The moment the aspect is exact."],
      ["Dissolving", "arrow-up-right", "The moment the aspect leaves orb."],
    ]),
  ),
];

// 🔑 Public Constants

/** Every field and value, in rank order; the service names the body values. */
export const ATTRIBUTE_TAXONOMY: readonly AttributeFieldDefinition[] = [
  field(
    "Event",
    ["Event Type", "tags", "What kind of event it is."],
    EVENT_TYPES,
  ),
  field(
    "Event",
    [
      "Event Subtype",
      "tag",
      "The finer kind of an event, such as a sign transit or a lunar phase.",
    ],
    EVENT_SUBTYPES,
  ),
  ...EVENT_TIME_FIELDS,
  field("Body", ["Body", "globe", "The bodies an event involves."], []),
  field(
    "Body",
    [
      "Body Type",
      "boxes",
      "Whether a body is a luminary, planet, asteroid or point.",
    ],
    rows([
      ["Luminary", "sun-moon", "The Sun and the Moon."],
      ["Planet", "earth", "The planets."],
      [
        "Asteroid",
        "mountain",
        "Asteroids, centaurs and trans-Neptunian objects.",
      ],
      ["Point", "map-pin", "Calculated points: lunar, orbital and deep-sky."],
    ]),
  ),
  field(
    "Body",
    [
      "Body Class",
      "list-tree",
      "The finer kind of a body: a planet's reach, an asteroid's orbit or a point's family.",
    ],
    [
      ...rows(
        [
          ["Personal", "user", "Mercury, Venus and Mars."],
          ["Social", "users", "Jupiter and Saturn."],
          ["Outer", "telescope", "Uranus, Neptune and Pluto."],
        ],
        "Planets",
      ),
      ...rows(
        [
          ["Main Belt", "circle-dashed", "Asteroids between Mars and Jupiter."],
          [
            "Centaur",
            "split",
            "Bodies whose orbits cross those of the giant planets.",
          ],
          ["Trans-Neptunian", "rocket", "Bodies orbiting beyond Neptune."],
        ],
        "Asteroids",
      ),
      ...rows(
        [
          [
            "Lunar",
            "moon-star",
            "Points of the Moon's orbit, mean, true and osculating.",
          ],
          [
            "Earth Apsis",
            "sun",
            "Where the Earth comes nearest the Sun and lies farthest.",
          ],
          [
            "Planetary Node",
            "waypoints",
            "Where each planet's orbit crosses the ecliptic.",
          ],
          [
            "Planetary Apsis",
            "orbit",
            "Where each planet comes nearest the Sun and lies farthest from it.",
          ],
          [
            "Planetary Focus",
            "focus",
            "The empty focus of each planet's orbit.",
          ],
          [
            "Deep Sky",
            "sparkles",
            "Fixed places in the deep sky, precessed to date.",
          ],
        ],
        "Points",
      ),
    ],
  ),
  field(
    "Body",
    [
      "Body Polarity",
      "scale",
      "Whether tradition counts a planet as fortunate or difficult.",
    ],
    rows([
      [
        "Benefic",
        "smile",
        "The bodies tradition counts as fortunate: Venus and Jupiter.",
      ],
      [
        "Malefic",
        "frown",
        "The bodies tradition counts as difficult: Mars and Saturn.",
      ],
    ]),
  ),
  field(
    "Sign",
    ["Sign", "stars", "The twelve signs of the zodiac, in order."],
    family(
      "stars",

      ZODIAC.map((sign) => [
        _.startCase(sign),
        `The sign of ${SIGN_FIGURES[sign]}, a ${MODALITY_BY_SIGN[sign].toLowerCase()} ${ELEMENT_BY_SIGN[sign].toLowerCase()} sign.`,
      ]),
    ),
  ),
  field(
    "Sign",
    ["Element", "flame", "The element of a sign: fire, earth, air or water."],
    rows([
      ["Fire", "flame", "Aries, Leo and Sagittarius."],
      ["Earth", "mountain", "Taurus, Virgo and Capricorn."],
      ["Air", "wind", "Gemini, Libra and Aquarius."],
      ["Water", "droplets", "Cancer, Scorpio and Pisces."],
    ]),
  ),
  field(
    "Sign",
    [
      "Modality",
      "repeat",
      "The modality of a sign: cardinal, fixed or mutable.",
    ],
    family("repeat", [
      [
        "Cardinal",
        "Signs that start a season: Aries, Cancer, Libra, Capricorn.",
      ],
      [
        "Fixed",
        "Signs in the middle of a season: Taurus, Leo, Scorpio, Aquarius.",
      ],
      [
        "Mutable",
        "Signs that end a season: Gemini, Virgo, Sagittarius, Pisces.",
      ],
    ]),
  ),
  field(
    "Sign",
    [
      "Sign Polarity",
      "contrast",
      "The polarity of a sign: positive or negative.",
    ],
    family("contrast", [
      ["Positive", "Fire and air signs: outward."],
      ["Negative", "Earth and water signs: receptive."],
    ]),
  ),
  field(
    "Sign",
    ["Dignity", "crown", "How strongly a planet sits in its sign."],
    rows([
      ["Domicile", "house", "The planet sits in its home sign: strong."],
      [
        "Exaltation",
        "trending-up",
        "The planet sits in the sign where it is honored.",
      ],
      [
        "Detriment",
        "trending-down",
        "The planet sits opposite its home sign: weak.",
      ],
      [
        "Fall",
        "arrow-down",
        "The planet sits opposite its exaltation: lowered.",
      ],
      [
        "Peregrine",
        "compass",
        "The planet holds no dignity or debility in the sign.",
      ],
    ]),
  ),
  field(
    "Sign",
    [
      "Sign Division",
      "columns-3",
      "How a sign is divided: not at all, into decans or into halves.",
    ],
    rows([
      [
        "Whole Sign",
        "log-in",
        "A body entering a whole sign or staying in it.",
      ],
      ["Decans", "layers", "The thirds of a sign, ten degrees each."],
      ["Halves", "split", "The halves of a sign, fifteen degrees each."],
    ]),
  ),
  field(
    "Sign",
    [
      "Sign Portion",
      "chart-pie",
      "The part of a sign a body is in: the whole, a decan or a half.",
    ],
    [
      ...rows([
        ["Whole", "log-in", "A body entering a whole sign or staying in it."],
      ]),
      ...family(
        "layers",
        [
          ["First Decan", "The first ten degrees of a sign."],
          ["Second Decan", "The middle ten degrees of a sign."],
          ["Third Decan", "The last ten degrees of a sign."],
        ],
        "Decans",
      ),
      ...family(
        "split",
        [
          ["First Half", "The first fifteen degrees of a sign."],
          ["Second Half", "The last fifteen degrees of a sign."],
        ],
        "Halves",
      ),
    ],
  ),
  ...ASPECT_FIELDS,
  ...CYCLE_FIELDS,
];

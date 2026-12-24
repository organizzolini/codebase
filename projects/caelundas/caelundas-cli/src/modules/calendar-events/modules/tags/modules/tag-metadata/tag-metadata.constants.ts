import _ from "lodash";

import {
  ELEMENT_BY_SIGN,
  MODALITY_BY_SIGN,
} from "../../../tag-paths/tag-dimensions.constants";
import { family, field, rows } from "../../tags.utilities";

import { ASPECT_FIELDS } from "./tag-metadata-aspects.constants";
import { CYCLE_FIELDS } from "./tag-metadata-cycles.constants";
import { SIGN_FIGURES } from "./tag-metadata-notes.constants";

import type { Sign } from "../../../../../ephemeris/ephemeris.types";
import type { TagFieldDefinition } from "../../tags.types";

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

const EVENT_TYPES = rows([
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

// 🔑 Public Constants

/** Every field and value, in rank order; the service names the body values. */
export const TAG_TAXONOMY: readonly TagFieldDefinition[] = [
  field(
    "Event",
    ["Event Type", "tags", "What kind of event it is."],
    EVENT_TYPES,
  ),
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

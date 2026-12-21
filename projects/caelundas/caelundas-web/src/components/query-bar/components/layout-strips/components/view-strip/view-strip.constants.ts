import { EMPTY_EVENT_FILTER } from "../../../filter-strip/hooks/use-filter-query/event-filters.constants";

import type { EventFilterRule } from "../../../filter-strip/hooks/use-filter-query/event-filters.types";
import type { ViewSearch } from "../layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas";
import type { ViewLink } from "./view-strip.types";

// 🔐 Private Constants

/** Boundary moments and stations omitted by span views. */
const WITHOUT_BOUNDARIES: EventFilterRule = {
  id: "view-omit-boundary",
  operator: "is_none_of",
  path: ["tag:temporality"],
  type: "rule",
  value: ["temporality_perfective_boundary"],
};

/** Planets in rank order; each has the five points below. */
const PLANETS = "mercury venus mars jupiter saturn uranus neptune pluto".split(
  " ",
);

/** A planet's points, in the order the ephemeris lists them. */
const PLANET_POINT_KINDS =
  "aphelion north-node perihelion second-focus south-node".split(" ");

/** Asteroids in rank order, as the tag ranks list them. */
const ASTEROIDS =
  "ceres pallas juno vesta chiron astraea hebe hygiea pholus nessus typhon ixion quaoar sedna orcus haumea eris makemake gonggong".split(
    " ",
  );

/** Calculated points in rank order, before the planet points. */
const CALCULATED_POINTS =
  "earth-aphelion earth-perihelion interpolated-lunar-apogee interpolated-lunar-perigee lilith lunar-apogee lunar-perigee mean-lunar-node north-lunar-node south-lunar-node".split(
    " ",
  );

const DEEP_SKY_POINTS =
  "andromeda-galaxy cmb-dipole-apex crab-nebula dipole-repeller galactic-center galactic-north-pole great-attractor orion-nebula pleiades shapley-attractor solar-apex supergalactic-center".split(
    " ",
  );

const PLANET_POINTS = PLANETS.flatMap((planet) =>
  PLANET_POINT_KINDS.map((kind) => `${planet}-${kind}`),
);

/** Every body key in rank order, one group each. */
const BODY_KEYS: string[] = [
  "body_luminary_sun",
  "body_luminary_moon",
  ...PLANETS.map((planet) => `body_planet_${planet}`),
  ...ASTEROIDS.map((asteroid) => `body_asteroid_${asteroid}`),
  ...[...CALCULATED_POINTS, ...PLANET_POINTS, ...DEEP_SKY_POINTS].map(
    (point) => `body_point_${point}`,
  ),
];

const SUN_AND_PLANET_KEYS = new Set(
  BODY_KEYS.filter(
    (key) => key === "body_luminary_sun" || key.startsWith("body_planet_"),
  ),
);

// Negative on purpose: an aspect carries a tag for each of its bodies, so an
// any-of rule naming Mars would keep Moon Conjunct Mars.
/** Aspects between the Sun and planets only: every other body dropped. */
const ONLY_SUN_AND_PLANETS: EventFilterRule = {
  id: "view-aspects-omit-bodies",
  operator: "is_none_of",
  path: ["tag:body"],
  type: "rule",
  value: BODY_KEYS.filter((key) => !SUN_AND_PLANET_KEYS.has(key)),
};

/** Parameters of the Signs view, which bare links open on. */
const SIGNS_SEARCH: ViewSearch = {
  filter: {
    combinator: "and",
    id: "view-signs",
    rules: [
      {
        id: "view-signs-0",
        operator: "is_any_of",
        path: ["tag:sign"],
        type: "rule",
        value: ["sign_transit_full"],
      },
      WITHOUT_BOUNDARIES,
    ],
    type: "group",
  },
  group: [
    {
      field: "tag:sign",
      tags: [
        "sign_zodiac_aries",
        "sign_zodiac_taurus",
        "sign_zodiac_gemini",
        "sign_zodiac_cancer",
        "sign_zodiac_leo",
        "sign_zodiac_virgo",
        "sign_zodiac_libra",
        "sign_zodiac_scorpio",
        "sign_zodiac_sagittarius",
        "sign_zodiac_capricorn",
        "sign_zodiac_aquarius",
        "sign_zodiac_pisces",
      ],
    },
    { field: "tag:body", tags: BODY_KEYS },
  ],
  sort: [
    { direction: "asc", key: "tag", tag: "tag:sign" },
    { direction: "asc", key: "tag", tag: "tag:body" },
  ],
};

// 🔑 Public Constants

export const TITLE = "View";

/** What the view search asks for. */
export const SEARCH_PLACEHOLDER = "Search views...";

export const ALL_EVENTS_ID = "all-events";

export const CUSTOM_ID = "custom";

/** The view a link with no filter, group or sort opens on. */
export const OPENING_VIEW_ID = "signs";

/** Parameters a link with no filter, group or sort opens on. */
export const OPENING_VIEW_SEARCH: ViewSearch = SIGNS_SEARCH;

/** The icon of the facet while the link matches no view. */
export const CUSTOM_VIEW_ICON = "pencil-ruler";

/** The views, in menu order. */
export const VIEWS: readonly ViewLink[] = [
  {
    description:
      "Every aspect pattern, major, minor, specialty and compound, by pattern, without the Moon, asteroids or points.",
    icon: "triangle",
    id: "aspects",
    name: "Aspects",
    search: {
      filter: {
        combinator: "and",
        id: "view-aspects",
        rules: [
          {
            combinator: "or",
            id: "view-aspects-kept",
            rules: [
              {
                id: "view-aspects-0",
                operator: "is_any_of",
                path: ["tag:aspect"],
                type: "rule",
                value: ["aspect_simple"],
              },
              {
                id: "view-aspects-1",
                operator: "is_any_of",
                path: ["tag:aspect"],
                type: "rule",
                value: ["aspect_compound"],
              },
            ],
            type: "group",
          },
          ONLY_SUN_AND_PLANETS,
          WITHOUT_BOUNDARIES,
        ],
        type: "group",
      },
      group: [
        {
          field: "tag:aspect",
          tags: [
            "aspect_harmonic_harmonic-1_conjunct",
            "aspect_harmonic_harmonic-6_sextile",
            "aspect_harmonic_harmonic-4_square",
            "aspect_harmonic_harmonic-3_trine",
            "aspect_harmonic_harmonic-2_opposite",
            "aspect_harmonic_harmonic-12_semisextile",
            "aspect_harmonic_harmonic-8_semisquare",
            "aspect_harmonic_harmonic-8_sesquiquadrate",
            "aspect_harmonic_harmonic-12_quincunx",
            "aspect_harmonic_harmonic-11_undecile",
            "aspect_harmonic_harmonic-10_decile",
            "aspect_harmonic_harmonic-9_novile",
            "aspect_harmonic_harmonic-7_septile",
            "aspect_harmonic_harmonic-5_quintile",
            "aspect_harmonic_harmonic-10_tredecile",
            "aspect_harmonic_harmonic-5_biquintile",
            "aspect_compound_triple_grand-trine",
            "aspect_compound_triple_t-square",
            "aspect_compound_triple_yod",
            "aspect_compound_quadruple_grand-cross",
            "aspect_compound_quadruple_kite",
            "aspect_compound_quintuple_pentagram",
            "aspect_compound_sextuple_hexagram",
            "aspect_compound_stellium_3-body",
            "aspect_compound_stellium_4-body",
            "aspect_compound_stellium_5-body",
            "aspect_compound_stellium_6-body",
            "aspect_compound_stellium_7-body",
            "aspect_compound_stellium_8-body",
            "aspect_compound_stellium_9-body",
            "aspect_compound_stellium_10-body",
            "aspect_compound_stellium_11-body",
            "aspect_compound_stellium_12-body",
          ],
        },
      ],
      sort: [
        { direction: "asc", key: "tag", tag: "tag:aspect" },
        { direction: "asc", key: "tag", tag: "tag:body" },
      ],
    },
  },
  {
    description: "Which sign each body is in: its whole stay there.",
    icon: "stars",
    id: OPENING_VIEW_ID,
    name: "Signs",
    search: SIGNS_SEARCH,
  },
  {
    description:
      "The retrograde and direct periods of each planet, without the stations that bound them.",
    icon: "undo-2",
    id: "retrogrades",
    name: "Retrogrades",
    search: {
      filter: {
        combinator: "and",
        id: "view-retrogrades",
        rules: [
          {
            id: "view-retrogrades-0",
            operator: "is_any_of",
            path: ["tag:planetary"],
            type: "rule",
            value: ["planetary_direction"],
          },
          WITHOUT_BOUNDARIES,
        ],
        type: "group",
      },
      group: [{ field: "tag:planetary", parent: "planetary_direction" }],
      sort: [{ direction: "asc", key: "tag", tag: "planetary_direction" }],
    },
  },
  {
    description:
      "The Sun's year: solstices, equinoxes, the points between them, its apsides and the seasons.",
    icon: "sun",
    id: "solar",
    name: "Solar",
    search: {
      filter: {
        combinator: "and",
        id: "view-solar",
        rules: [
          {
            combinator: "or",
            id: "view-solar-kept",
            rules: [
              {
                id: "view-solar-0",
                operator: "is_any_of",
                path: ["tag:yearly"],
                type: "rule",
                value: ["yearly_quarters"],
              },
              {
                id: "view-solar-1",
                operator: "is_any_of",
                path: ["tag:yearly"],
                type: "rule",
                value: ["yearly_eighths"],
              },
              {
                id: "view-solar-2",
                operator: "is_any_of",
                path: ["tag:yearly"],
                type: "rule",
                value: ["yearly_hexadecan"],
              },
              {
                id: "view-solar-3",
                operator: "is_any_of",
                path: ["tag:yearly"],
                type: "rule",
                value: ["yearly_interval"],
              },
              {
                id: "view-solar-4",
                operator: "is_any_of",
                path: ["tag:yearly"],
                type: "rule",
                value: ["yearly_helios"],
              },
            ],
            type: "group",
          },
          WITHOUT_BOUNDARIES,
        ],
        type: "group",
      },
      group: [{ field: "tag:yearly" }],
      sort: [{ direction: "asc", key: "tag", tag: "tag:yearly" }],
    },
  },
  {
    description: "The Sun's and Moon's days: rises, sets, and the twilights.",
    icon: "sunrise",
    id: "terrestrial",
    name: "Terrestrial",
    search: {
      filter: {
        combinator: "and",
        id: "view-terrestrial",
        rules: [
          {
            combinator: "or",
            id: "view-terrestrial-kept",
            rules: [
              {
                id: "view-terrestrial-0",
                operator: "is_any_of",
                path: ["tag:daily"],
                type: "rule",
                value: ["daily_solar"],
              },
              {
                id: "view-terrestrial-1",
                operator: "is_any_of",
                path: ["tag:daily"],
                type: "rule",
                value: ["daily_lunar"],
              },
              {
                id: "view-terrestrial-2",
                operator: "is_any_of",
                path: ["tag:daily"],
                type: "rule",
                value: ["daily_twilight"],
              },
            ],
            type: "group",
          },
          WITHOUT_BOUNDARIES,
        ],
        type: "group",
      },
      group: [{ field: "tag:daily" }],
      sort: [{ direction: "asc", key: "tag", tag: "tag:daily" }],
    },
  },
  {
    description:
      "The Moon's month: its eight phases, and its perigee and apogee.",
    icon: "moon",
    id: "lunar",
    name: "Lunar",
    search: {
      filter: {
        combinator: "and",
        id: "view-lunar",
        rules: [
          {
            combinator: "or",
            id: "view-lunar-kept",
            rules: [
              {
                id: "view-lunar-0",
                operator: "is_any_of",
                path: ["tag:lunar"],
                type: "rule",
                value: ["lunar_phase"],
              },
              {
                id: "view-lunar-1",
                operator: "is_any_of",
                path: ["tag:lunar"],
                type: "rule",
                value: ["lunar_apsides"],
              },
            ],
            type: "group",
          },
          WITHOUT_BOUNDARIES,
        ],
        type: "group",
      },
      group: [{ field: "tag:lunar" }],
      sort: [{ direction: "asc", key: "tag", tag: "tag:lunar" }],
    },
  },
  {
    description:
      "Mercury's, Venus's and Mars's synodic cycles, by stage: rise and set, visibility, elongation, brightest.",
    icon: "refresh-cw",
    id: "synodic",
    name: "Synodic",
    search: {
      filter: {
        combinator: "and",
        id: "view-synodic",
        rules: [
          {
            id: "view-synodic-0",
            operator: "is_any_of",
            path: ["tag:planetary"],
            type: "rule",
            value: ["planetary_synodic"],
          },
          WITHOUT_BOUNDARIES,
        ],
        type: "group",
      },
      group: [
        {
          field: "tag:planetary",
          tags: [
            "planetary_synodic_rise-and-set",
            "planetary_synodic_visibility",
            "planetary_synodic_widening",
            "planetary_synodic_elongation",
            "planetary_synodic_brightest",
            "planetary_synodic_opposition",
            "planetary_synodic_closing",
          ],
        },
        { field: "tag:body", tags: BODY_KEYS },
      ],
      sort: [
        { direction: "asc", key: "tag", tag: "tag:planetary" },
        { direction: "asc", key: "tag", tag: "tag:body" },
      ],
    },
  },
  {
    description: "Solar and lunar eclipses, by kind, frame and phase.",
    icon: "eclipse",
    id: "eclipses",
    name: "Eclipses",
    search: {
      filter: {
        combinator: "and",
        id: "view-eclipses",
        rules: [
          {
            combinator: "or",
            id: "view-eclipses-kept",
            rules: [
              {
                id: "view-eclipses-0",
                operator: "is_any_of",
                path: ["tag:eclipse"],
                type: "rule",
                value: ["eclipse_solar"],
              },
              {
                id: "view-eclipses-1",
                operator: "is_any_of",
                path: ["tag:eclipse"],
                type: "rule",
                value: ["eclipse_lunar"],
              },
            ],
            type: "group",
          },
          WITHOUT_BOUNDARIES,
        ],
        type: "group",
      },
      group: [{ field: "tag:eclipse" }],
      sort: [{ direction: "asc", key: "tag", tag: "tag:eclipse" }],
    },
  },
  {
    description: "Every event, with the default grouping and sort.",
    icon: "layers",
    id: ALL_EVENTS_ID,
    name: "All Events",
    search: {
      filter: EMPTY_EVENT_FILTER,
      group: undefined,
      sort: undefined,
    },
  },
];

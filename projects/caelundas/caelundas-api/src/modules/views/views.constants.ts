import { TAG_OPERATORS } from "../filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.constants";
import { EventFilterCombinator } from "../filtering/modules/filterable/event-filter-combinator.entities";

import type { View, ViewGroup, ViewRule } from "./views.types";

// 🔐 Private Constants

/** Tags a Moon-free view drops, since lunar aspects change often. */
const WITHOUT_THE_MOON: ViewRule = {
  operator: TAG_OPERATORS.isNoneOf,
  root: "body",
  tags: ["body_luminary_moon"],
};

/** Boundary moments and stations, which the spans show instead. */
const WITHOUT_BOUNDARIES: ViewRule = {
  operator: TAG_OPERATORS.isNoneOf,
  root: "temporality",
  tags: ["temporality_perfective_boundary"],
};

/** Long cycles, few enough to read without a filter, across four roots. */
const LONG_CYCLES: ViewGroup = {
  combinator: EventFilterCombinator.OR,
  rules: [
    {
      operator: TAG_OPERATORS.isAnyOf,
      root: "planetary",
      tags: ["planetary_direction"],
    },
    {
      operator: TAG_OPERATORS.isAnyOf,
      root: "planetary",
      tags: ["planetary_synodic"],
    },
    {
      operator: TAG_OPERATORS.isAnyOf,
      root: "eclipse",
      tags: ["eclipse_solar"],
    },
    {
      operator: TAG_OPERATORS.isAnyOf,
      root: "eclipse",
      tags: ["eclipse_lunar"],
    },
    { operator: TAG_OPERATORS.isAnyOf, root: "lunar", tags: ["lunar_phase"] },
    { operator: TAG_OPERATORS.isAnyOf, root: "lunar", tags: ["lunar_apsides"] },
    {
      operator: TAG_OPERATORS.isAnyOf,
      root: "yearly",
      tags: ["yearly_quarters"],
    },
    {
      operator: TAG_OPERATORS.isAnyOf,
      root: "yearly",
      tags: ["yearly_eighths"],
    },
    {
      operator: TAG_OPERATORS.isAnyOf,
      root: "yearly",
      tags: ["yearly_hexadecan"],
    },
    {
      operator: TAG_OPERATORS.isAnyOf,
      root: "yearly",
      tags: ["yearly_interval"],
    },
    {
      operator: TAG_OPERATORS.isAnyOf,
      root: "yearly",
      tags: ["yearly_helios"],
    },
  ],
};

/** Major aspects, as a rule. */
const MAJOR_ASPECTS: ViewRule = {
  operator: TAG_OPERATORS.isAnyOf,
  root: "aspect",
  tags: ["aspect_simple_major"],
};

/** Whole stay of a planet in a sign. */
const SIGN_STAYS: ViewRule = {
  operator: TAG_OPERATORS.isAnyOf,
  root: "sign",
  tags: ["sign_transit_full"],
};

// 🔑 Public Constants

/** View the calendar opens on when its link names none. */
export const DEFAULT_VIEW_ID = "highlights";

/** Views before the boundary exclusion is added. */
const VIEW_DEFINITIONS: readonly View[] = [
  {
    description:
      "Major aspects between the planets, planets in signs, eclipses and the long cycles, without the Moon's fast changes. About ten events a day.",
    filter: {
      combinator: EventFilterCombinator.OR,
      rules: [
        {
          combinator: EventFilterCombinator.AND,
          rules: [MAJOR_ASPECTS, WITHOUT_THE_MOON],
        },
        {
          combinator: EventFilterCombinator.AND,
          rules: [SIGN_STAYS, WITHOUT_THE_MOON],
        },
        LONG_CYCLES,
      ],
    },
    id: DEFAULT_VIEW_ID,
    name: "Highlights",
  },
  {
    description:
      "Conjunctions, sextiles, squares, trines and oppositions between planets, without the Moon.",
    filter: {
      combinator: EventFilterCombinator.AND,
      rules: [MAJOR_ASPECTS, WITHOUT_THE_MOON],
    },
    id: "major-aspects",
    name: "Major aspects",
  },
  {
    description:
      "Every aspect, minor and specialty ones included, leaving out the Moon since it changes so frequently.",
    filter: {
      combinator: EventFilterCombinator.AND,
      rules: [
        {
          combinator: EventFilterCombinator.OR,
          rules: [
            {
              operator: TAG_OPERATORS.isAnyOf,
              root: "aspect",
              tags: ["aspect_simple"],
            },
            {
              operator: TAG_OPERATORS.isAnyOf,
              root: "aspect",
              tags: ["aspect_compound"],
            },
          ],
        },
        WITHOUT_THE_MOON,
      ],
    },
    id: "aspects-without-the-moon",
    name: "Aspects without the Moon",
  },
  {
    description:
      "Aspects among three or more bodies: grand trines, T-squares, yods, kites, grand crosses and stelliums.",
    filter: {
      combinator: EventFilterCombinator.AND,
      rules: [
        {
          operator: TAG_OPERATORS.isAnyOf,
          root: "aspect",
          tags: ["aspect_compound"],
        },
        WITHOUT_THE_MOON,
      ],
    },
    id: "aspect-patterns",
    name: "Aspect patterns",
  },
  {
    description:
      "A planet's stay in a sign, in a decan of one, or in half of one.",
    filter: {
      combinator: EventFilterCombinator.AND,
      rules: [
        {
          operator: TAG_OPERATORS.isAnyOf,
          root: "sign",
          tags: [
            "sign_transit_full",
            "sign_transit_decan_first-decan",
            "sign_transit_decan_second-decan",
            "sign_transit_decan_third-decan",
            "sign_transit_half_first-half",
            "sign_transit_half_second-half",
          ],
        },
      ],
    },
    id: "planet-sign-events",
    name: "Planet-sign events",
  },
  {
    description:
      "Retrograde and direct periods, planetary phases, eclipses, and the monthly lunar, annual solar and apsis cycles.",
    filter: { combinator: EventFilterCombinator.AND, rules: [LONG_CYCLES] },
    id: "planetary-cycles",
    name: "Planetary cycles",
  },
  {
    description:
      "The Sun's and Moon's days: sunrise, transit and set, moonrise, and the twilights around them.",
    filter: {
      combinator: EventFilterCombinator.OR,
      rules: [
        {
          operator: TAG_OPERATORS.isAnyOf,
          root: "daily",
          tags: ["daily_solar"],
        },
        {
          operator: TAG_OPERATORS.isAnyOf,
          root: "daily",
          tags: ["daily_lunar"],
        },
        {
          operator: TAG_OPERATORS.isAnyOf,
          root: "daily",
          tags: ["daily_twilight"],
        },
      ],
    },
    id: "daily-cycles",
    name: "Daily cycles",
  },
];

/** Views in menu order; each leaves out the boundary moments. */
export const VIEWS: readonly View[] = VIEW_DEFINITIONS.map((view) => ({
  ...view,
  filter: {
    combinator: EventFilterCombinator.AND,
    rules: [view.filter, WITHOUT_BOUNDARIES],
  },
}));

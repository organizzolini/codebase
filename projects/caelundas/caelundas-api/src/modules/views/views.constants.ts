import { TAG_OPERATORS } from "../filtering/modules/predicates/event-filter-fields.constants";
import { EventFilterCombinator } from "../filtering/modules/rules/event-filter-combinator.entities";

import type { View, ViewGroup, ViewRule } from "./views.types";

// 🔐 Private Constants

/** Tags a Moon-free view drops, since lunar aspects change often. */
const WITHOUT_THE_MOON: ViewRule = {
  operator: TAG_OPERATORS.isNoneOf,
  paths: ["Luminary / Moon"],
  root: "Body",
};

/** Moments a span starts or ends on, and stations: the spans show those periods, so the views leave them out. */
const WITHOUT_BOUNDARIES: ViewRule = {
  operator: TAG_OPERATORS.isNoneOf,
  paths: ["Perfective / Boundary"],
  root: "Temporality",
};

/** Long cycles, few enough to read without a filter, across four roots. */
const LONG_CYCLES: ViewGroup = {
  combinator: EventFilterCombinator.OR,
  rules: [
    {
      operator: TAG_OPERATORS.isAnyOf,
      paths: ["Direction"],
      root: "Planetary",
    },
    { operator: TAG_OPERATORS.isAnyOf, paths: ["Synodic"], root: "Planetary" },
    { operator: TAG_OPERATORS.isAnyOf, paths: ["Solar"], root: "Eclipse" },
    { operator: TAG_OPERATORS.isAnyOf, paths: ["Lunar"], root: "Eclipse" },
    { operator: TAG_OPERATORS.isAnyOf, paths: ["Phase"], root: "Lunar" },
    { operator: TAG_OPERATORS.isAnyOf, paths: ["Apsides"], root: "Lunar" },
    { operator: TAG_OPERATORS.isAnyOf, paths: ["Quarters"], root: "Yearly" },
    { operator: TAG_OPERATORS.isAnyOf, paths: ["Eighths"], root: "Yearly" },
    { operator: TAG_OPERATORS.isAnyOf, paths: ["Hexadecan"], root: "Yearly" },
    { operator: TAG_OPERATORS.isAnyOf, paths: ["Interval"], root: "Yearly" },
    { operator: TAG_OPERATORS.isAnyOf, paths: ["Helios"], root: "Yearly" },
  ],
};

/** Major aspects, as a rule. */
const MAJOR_ASPECTS: ViewRule = {
  operator: TAG_OPERATORS.isAnyOf,
  paths: ["Simple / Major"],
  root: "Aspect",
};

/** A planet's whole stay in a sign, which Full holds apart from its decan and half stays. */
const SIGN_STAYS: ViewRule = {
  operator: TAG_OPERATORS.isAnyOf,
  paths: ["Transit / Full"],
  root: "Sign",
};

// 🔑 Public Constants

/** View the calendar opens on when its link names none. */
export const DEFAULT_VIEW_ID = "highlights";

/** Views in menu order, before {@link WITHOUT_BOUNDARIES} is added to each. */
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
              paths: ["Simple"],
              root: "Aspect",
            },
            {
              operator: TAG_OPERATORS.isAnyOf,
              paths: ["Compound"],
              root: "Aspect",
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
          paths: ["Compound"],
          root: "Aspect",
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
          paths: [
            "Transit / Full",
            "Transit / Decan / First Decan",
            "Transit / Decan / Second Decan",
            "Transit / Decan / Third Decan",
            "Transit / Half / First Half",
            "Transit / Half / Second Half",
          ],
          root: "Sign",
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
        { operator: TAG_OPERATORS.isAnyOf, paths: ["Solar"], root: "Daily" },
        { operator: TAG_OPERATORS.isAnyOf, paths: ["Lunar"], root: "Daily" },
        { operator: TAG_OPERATORS.isAnyOf, paths: ["Twilight"], root: "Daily" },
      ],
    },
    id: "daily-cycles",
    name: "Daily cycles",
  },
];

/** Views in menu order; missing tags are skipped, not fatal. Each leaves out the boundary moments. */
export const VIEWS: readonly View[] = VIEW_DEFINITIONS.map((view) => ({
  ...view,
  filter: {
    combinator: EventFilterCombinator.AND,
    rules: [view.filter, WITHOUT_BOUNDARIES],
  },
}));

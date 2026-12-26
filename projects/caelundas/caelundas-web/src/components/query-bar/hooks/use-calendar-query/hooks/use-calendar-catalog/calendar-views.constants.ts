import type { ViewLink, ViewSearch } from "./use-calendar-catalog.types";
import type { QueryFilterRule } from "@codebase/presentation";

// 🔐 Private Constants

/** Boundary moments and stations omitted by span views. */
const WITHOUT_BOUNDARIES: QueryFilterRule = {
  field: "temporality",
  negated: true,
  operator: "IS",
  values: ["temporality-boundary"],
};

// Negative on purpose: an aspect carries an attribute for each of its bodies, so an
// any-of rule naming Mars would keep Moon Conjunct Mars.
/** Aspects between the Sun and the planets only. */
const ONLY_SUN_AND_PLANETS: readonly QueryFilterRule[] = [
  {
    field: "body-type",
    negated: true,
    operator: "IS",
    values: ["body-type-asteroid", "body-type-point"],
  },
  {
    field: "body",
    negated: true,
    operator: "IS",
    values: ["body-moon"],
  },
];

/** Parameters of the Signs view, which bare links open on. */
const SIGNS_SEARCH: ViewSearch = {
  filtering: {
    rules: [
      {
        field: "event-subtype",
        operator: "IS",
        values: ["event-subtype-sign-transit"],
      },
      {
        field: "sign-portion",
        operator: "IS",
        values: ["sign-portion-whole"],
      },
      WITHOUT_BOUNDARIES,
    ],
  },
  grouping: { levels: ["sign", "body"] },
  sorting: {
    levels: [
      { field: "sign", order: "ASCENDING" },
      { field: "body", order: "ASCENDING" },
    ],
  },
};

// 🔑 Public Constants

/** What the view search asks for. */
export const VIEW_PLACEHOLDER = "Search views...";

/** The view a bare link opens on, where offered. */
export const OPENING_VIEW_ID = "signs";

/** The views, in menu order. */
export const VIEWS: readonly ViewLink[] = [
  {
    description:
      "Every major, minor, specialty and declination aspect, by aspect, without the Moon, asteroids or points.",
    icon: "triangle",
    id: "aspects",
    name: "Aspects",
    search: {
      filtering: {
        rules: [
          {
            field: "event-subtype",
            operator: "IS",
            values: ["event-subtype-simple-aspect"],
          },
          ...ONLY_SUN_AND_PLANETS,
          WITHOUT_BOUNDARIES,
        ],
      },
      grouping: { levels: ["simple-aspect"] },
      sorting: {
        levels: [
          { field: "simple-aspect", order: "ASCENDING" },
          { field: "body", order: "ASCENDING" },
        ],
      },
    },
  },
  {
    description:
      "Every aspect pattern, by pattern, without the Moon, asteroids or points.",
    icon: "shapes",
    id: "compound-aspects",
    name: "Compound Aspects",
    search: {
      filtering: {
        rules: [
          {
            field: "event-subtype",
            operator: "IS",
            values: ["event-subtype-compound-aspect"],
          },
          ...ONLY_SUN_AND_PLANETS,
          WITHOUT_BOUNDARIES,
        ],
      },
      grouping: { levels: ["compound-aspect"] },
      sorting: {
        levels: [
          { field: "compound-aspect", order: "ASCENDING" },
          { field: "body", order: "ASCENDING" },
        ],
      },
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
      filtering: {
        rules: [
          {
            field: "direction",
            operator: "IS",
            values: ["direction"],
          },
          WITHOUT_BOUNDARIES,
        ],
      },
      grouping: { levels: ["direction"] },
      sorting: { levels: [{ field: "direction", order: "ASCENDING" }] },
    },
  },
  {
    description:
      "The Sun's year: solstices, equinoxes, the points between them, its apsides, the seasons and the halves by light.",
    icon: "sun",
    id: "solar",
    name: "Solar",
    search: {
      filtering: {
        rules: [
          {
            field: "event-subtype",
            operator: "IS",
            values: ["event-subtype-solar-year", "event-subtype-solar-apsis"],
          },
          WITHOUT_BOUNDARIES,
        ],
      },
      grouping: { levels: ["event-subtype", "year-division"] },
      sorting: {
        levels: [
          { field: "event-subtype", order: "ASCENDING" },
          { field: "year-division", order: "ASCENDING" },
        ],
      },
    },
  },
  {
    description: "The Sun's and Moon's days: rises, sets, and the twilights.",
    icon: "sunrise",
    id: "terrestrial",
    name: "Terrestrial",
    search: {
      filtering: {
        rules: [
          {
            field: "event-subtype",
            operator: "IS",
            values: [
              "event-subtype-solar-day",
              "event-subtype-lunar-day",
              "event-subtype-twilight",
            ],
          },
          WITHOUT_BOUNDARIES,
        ],
      },
      grouping: { levels: ["event-subtype"] },
      sorting: { levels: [{ field: "event-subtype", order: "ASCENDING" }] },
    },
  },
  {
    description:
      "The Moon's month: its eight phases, and its perigee and apogee.",
    icon: "moon",
    id: "lunar",
    name: "Lunar",
    search: {
      filtering: {
        rules: [
          {
            field: "event-subtype",
            operator: "IS",
            values: ["event-subtype-lunar-phase", "event-subtype-lunar-apsis"],
          },
          WITHOUT_BOUNDARIES,
        ],
      },
      grouping: { levels: ["event-subtype"] },
      sorting: { levels: [{ field: "event-subtype", order: "ASCENDING" }] },
    },
  },
  {
    description:
      "Mercury's, Venus's and Mars's synodic cycles, by stage: conjunction, rise and set, visibility, elongation, brightest, opposition.",
    icon: "refresh-cw",
    id: "synodic",
    name: "Synodic",
    search: {
      filtering: {
        rules: [
          {
            field: "event-subtype",
            operator: "IS",
            values: ["event-subtype-synodic-phase"],
          },
          WITHOUT_BOUNDARIES,
        ],
      },
      grouping: { levels: ["synodic-stage", "body"] },
      sorting: {
        levels: [
          { field: "synodic-stage", order: "ASCENDING" },
          { field: "body", order: "ASCENDING" },
        ],
      },
    },
  },
  {
    description: "Solar and lunar eclipses, by kind, frame and phase.",
    icon: "eclipse",
    id: "eclipses",
    name: "Eclipses",
    search: {
      filtering: {
        rules: [
          {
            field: "eclipse",
            operator: "IS",
            values: ["eclipse"],
          },
          WITHOUT_BOUNDARIES,
        ],
      },
      grouping: { levels: ["eclipse"] },
      sorting: { levels: [{ field: "eclipse", order: "ASCENDING" }] },
    },
  },
  {
    description: "Every event, with the default grouping and sort.",
    icon: "layers",
    id: "all-events",
    name: "All Events",
    search: {
      filtering: { rules: [] },
      grouping: undefined,
      sorting: undefined,
    },
  },
];

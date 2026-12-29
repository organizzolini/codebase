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
        field: "event-type",
        operator: "IS",
        values: ["event-type-sign"],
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
      "Every simple and compound aspect of the Sun and planets, by type, then body.",
    icon: "triangle",
    id: "aspects",
    name: "Aspects",
    search: {
      filtering: {
        rules: [
          {
            field: "event-type",
            operator: "IS",
            values: ["event-type-aspect"],
          },
          ...ONLY_SUN_AND_PLANETS,
          WITHOUT_BOUNDARIES,
        ],
      },
      grouping: { levels: ["aspect-type", "body"] },
      // Sorting by body would place each body by its aspects' other bodies.
      sorting: { levels: [{ field: "aspect-type", order: "ASCENDING" }] },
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
            field: "event-type",
            operator: "IS",
            values: ["event-type-solar"],
          },
          WITHOUT_BOUNDARIES,
        ],
      },
      // The apsides divide no year, so they fall under Other.
      grouping: { levels: ["year-division"] },
      sorting: { levels: [{ field: "year-division", order: "ASCENDING" }] },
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
            field: "event-type",
            operator: "IS",
            values: ["event-type-terrestrial"],
          },
          WITHOUT_BOUNDARIES,
        ],
      },
      grouping: { levels: ["body"] },
      sorting: { levels: [{ field: "body", order: "ASCENDING" }] },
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
            field: "event-type",
            operator: "IS",
            values: ["event-type-lunar"],
          },
          WITHOUT_BOUNDARIES,
        ],
      },
      // The apsides are no phase, so they fall under Other.
      grouping: { levels: ["lunar-phase"] },
      sorting: { levels: [{ field: "lunar-phase", order: "ASCENDING" }] },
    },
  },
  {
    description:
      "Mercury's, Venus's and Mars's synodic cycles, by phase: conjunction, rise and set, visibility, elongation, brightest, opposition.",
    icon: "refresh-cw",
    id: "synodic",
    name: "Synodic",
    search: {
      filtering: {
        rules: [
          {
            field: "synodic-phase",
            operator: "IS",
            values: ["synodic-phase"],
          },
          WITHOUT_BOUNDARIES,
        ],
      },
      grouping: { levels: ["synodic-phase", "body"] },
      sorting: {
        levels: [
          { field: "synodic-phase", order: "ASCENDING" },
          { field: "body", order: "ASCENDING" },
        ],
      },
    },
  },
  {
    description: "Solar and lunar eclipses, by type.",
    icon: "eclipse",
    id: "eclipses",
    name: "Eclipses",
    search: {
      filtering: {
        rules: [
          {
            field: "event-type",
            operator: "IS",
            values: ["event-type-eclipse"],
          },
          WITHOUT_BOUNDARIES,
        ],
      },
      grouping: { levels: ["eclipse-type"] },
      sorting: { levels: [{ field: "eclipse-type", order: "ASCENDING" }] },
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
